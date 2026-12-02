/**
 * WoW 3.3.5a Guides - Guild Roster System
 * Handles loading, displaying, and interacting with guild roster data
 * Data is periodically exported from a dedicated WoW addon
 */

class GuildRoster {
    constructor() {
        this.rosterData = [];
        this.filteredData = [];
        this.currentFilter = 'all'; // 'all', 'mains', 'alts'
        this.searchQuery = '';
        this.expandedMains = new Set();
        // Adjust path based on current page location
        this.rosterFile = this.getRosterFilePath();

        this.init();
    }

    getRosterFilePath() {
        // Check if we're in pages/guild/ subdirectory
        const path = window.location.pathname;
        if (path.includes('/pages/guild/')) {
            return '../../guild-roster.json';
        } else if (path.includes('/pages/')) {
            return '../guild-roster.json';
        }
        return 'guild-roster.json';
    }

    async init() {
        // Load roster data
        await this.loadRoster();

        // Setup event listeners
        this.setupEventListeners();

        // Initial render
        this.applyFilters();
        this.render();

        // Check for admin mode
        this.checkAdminMode();
    }

    async loadRoster() {
        try {
            // Try to load from localStorage first (for admin uploads)
            const savedRoster = localStorage.getItem('guild_roster_data');
            if (savedRoster) {
                this.rosterData = JSON.parse(savedRoster);
                this.updateLastUpdated();
                return;
            }

            // Otherwise load from JSON file
            const response = await fetch(this.rosterFile);
            if (response.ok) {
                this.rosterData = await response.json();
                this.updateLastUpdated();
            } else {
                // Load sample data if no file exists
                this.loadSampleData();
            }
        } catch (error) {
            console.warn('Could not load roster file, using sample data:', error);
            this.loadSampleData();
        }
    }

    loadSampleData() {
        // Sample data structure matching the addon export format
        this.rosterData = [
            {
                "name": "Arthasdk",
                "class": "DEATHKNIGHT",
                "level": 80,
                "rank": "Guild Master",
                "publicNote": "Main Tank - Blood",
                "officerNote": "Raid Leader - Main Tank",
                "isMain": true,
                "alts": [
                    { "name": "Arthaspal", "class": "PALADIN", "level": 80, "rank": "Raider", "publicNote": "Holy Healer", "officerNote": "Main: Arthasdk" },
                    { "name": "Arthaspri", "class": "PRIEST", "level": 80, "rank": "Member", "publicNote": "Disc Priest", "officerNote": "Main: Arthasdk" }
                ]
            },
            {
                "name": "Thrallsham",
                "class": "SHAMAN",
                "level": 80,
                "rank": "Officer",
                "publicNote": "Raid Leader - Ele/Resto",
                "officerNote": "Class Lead - Shaman",
                "isMain": true,
                "alts": [
                    { "name": "Thrallwar", "class": "WARRIOR", "level": 80, "rank": "Member", "publicNote": "Prot Tank", "officerNote": "Main: Thrallsham" }
                ]
            },
            {
                "name": "Jainaproud",
                "class": "MAGE",
                "level": 80,
                "rank": "Raider",
                "publicNote": "Arcane/Fire DPS",
                "officerNote": "Core DPS - Mage",
                "isMain": true,
                "alts": []
            },
            {
                "name": "Sylvanashunt",
                "class": "HUNTER",
                "level": 80,
                "rank": "Raider",
                "publicNote": "Marksmanship DPS",
                "officerNote": "Core DPS - Hunter",
                "isMain": true,
                "alts": [
                    { "name": "Sylvadalock", "class": "WARLOCK", "level": 80, "rank": "Member", "publicNote": "Affliction DPS", "officerNote": "Main: Sylvanashunt" }
                ]
            },
            {
                "name": "Utherlight",
                "class": "PALADIN",
                "level": 80,
                "rank": "Raider",
                "publicNote": "Holy Healer",
                "officerNote": "Healer Lead",
                "isMain": true,
                "alts": []
            }
        ];
        this.updateLastUpdated();
    }

    updateLastUpdated() {
        const now = new Date();
        const options = {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        };
        const lang = I18n.currentLang === 'bg' ? 'bg-BG' : 'en-US';
        const formatted = now.toLocaleDateString(lang, options);
        const el = document.getElementById('last-updated');
        if (el) el.textContent = formatted;
    }

    setupEventListeners() {
        // Search
        const searchInput = document.getElementById('roster-search');
        if (searchInput) {
            searchInput.addEventListener('input', (e) => {
                this.searchQuery = e.target.value.toLowerCase().trim();
                this.applyFilters();
                this.render();
            });
        }

        // Filter buttons
        document.querySelectorAll('.filter-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
                e.target.classList.add('active');
                this.currentFilter = e.target.dataset.filter;
                this.applyFilters();
                this.render();
            });
        });

        // Expand/Collapse all
        document.getElementById('expand-all')?.addEventListener('click', () => {
            const mainsWithAlts = this.filteredData.filter(m => m.isMain && m.alts && m.alts.length > 0);
            this.expandedMains = new Set(mainsWithAlts.map(m => m.name));
            this.render();
        });

        document.getElementById('collapse-all')?.addEventListener('click', () => {
            this.expandedMains.clear();
            this.render();
        });

        // Refresh
        document.getElementById('refresh-roster')?.addEventListener('click', async () => {
            await this.loadRoster();
            this.applyFilters();
            this.render();
        });

        // JSON Upload (Admin)
        document.getElementById('btn-upload')?.addEventListener('click', () => {
            document.getElementById('json-upload').click();
        });

        document.getElementById('json-upload')?.addEventListener('change', (e) => {
            const file = e.target.files[0];
            if (file) this.handleJsonUpload(file);
        });

        document.getElementById('confirm-upload')?.addEventListener('click', () => {
            this.confirmJsonUpload();
        });

        document.getElementById('cancel-upload')?.addEventListener('click', () => {
            this.cancelJsonUpload();
        });

        // Drag and drop
        const uploadArea = document.querySelector('.upload-area');
        if (uploadArea) {
            uploadArea.addEventListener('dragover', (e) => {
                e.preventDefault();
                uploadArea.classList.add('dragover');
            });
            uploadArea.addEventListener('dragleave', () => {
                uploadArea.classList.remove('dragover');
            });
            uploadArea.addEventListener('drop', (e) => {
                e.preventDefault();
                uploadArea.classList.remove('dragover');
                const file = e.dataTransfer.files[0];
                if (file && file.type === 'application/json') {
                    this.handleJsonUpload(file);
                }
            });
        }

        // Language change - re-render
        document.addEventListener('i18n:languageChanged', () => {
            this.updateLastUpdated();
            this.render();
        });
    }

    handleJsonUpload(file) {
        const reader = new FileReader();
        reader.onload = (e) => {
            try {
                const data = JSON.parse(e.target.result);
                // Validate structure
                if (Array.isArray(data)) {
                    document.getElementById('json-preview').textContent = JSON.stringify(data, null, 2);
                    document.getElementById('upload-preview').style.display = 'block';
                    this.pendingUpload = data;
                } else {
                    alert('Invalid JSON format: expected an array');
                }
            } catch (err) {
                alert('Invalid JSON file: ' + err.message);
            }
        };
        reader.readAsText(file);
    }

    confirmJsonUpload() {
        if (this.pendingUpload) {
            this.rosterData = this.pendingUpload;
            localStorage.setItem('guild_roster_data', JSON.stringify(this.rosterData));
            this.pendingUpload = null;
            document.getElementById('upload-preview').style.display = 'none';
            document.getElementById('json-upload').value = '';
            this.applyFilters();
            this.render();
            this.updateLastUpdated();
            alert(I18n.t('guildRoster.uploadSuccess') || 'Roster updated successfully!');
        }
    }

    cancelJsonUpload() {
        this.pendingUpload = null;
        document.getElementById('upload-preview').style.display = 'none';
        document.getElementById('json-upload').value = '';
    }

    checkAdminMode() {
        // Show admin section if URL has ?admin=true or localStorage flag
        const urlParams = new URLSearchParams(window.location.search);
        if (urlParams.get('admin') === 'true' || localStorage.getItem('guild_admin') === 'true') {
            document.getElementById('roster-admin').style.display = 'block';
        }
    }

    applyFilters() {
        this.filteredData = this.rosterData.filter(member => {
            // Search filter
            if (this.searchQuery) {
                const searchable = [
                    member.name,
                    member.class,
                    member.publicNote,
                    member.officerNote,
                    ...(member.alts || []).map(a => a.name + ' ' + a.class + ' ' + a.publicNote + ' ' + a.officerNote)
                ].join(' ').toLowerCase();

                if (!searchable.includes(this.searchQuery)) return false;
            }

            // Type filter: mains only, alts only, or all
            switch (this.currentFilter) {
                case 'mains':
                    return member.isMain === true;
                case 'alts':
                    return member.isMain !== true;
                default:
                    return true;
            }
        });

        // Sort: Mains first, then by rank, then by name
        this.filteredData.sort((a, b) => {
            // Mains first
            if (a.isMain !== b.isMain) return b.isMain - a.isMain;

            // Then by rank
            const rankOrder = { 'Guild Master': 0, 'Officer': 1, 'Raider': 2, 'Member': 3, 'Alt': 4 };
            const rankDiff = (rankOrder[a.rank] || 5) - (rankOrder[b.rank] || 5);
            if (rankDiff !== 0) return rankDiff;

            // Then by name
            return a.name.localeCompare(b.name);
        });
    }

    getClassInfo(className) {
        const classes = {
            DEATHKNIGHT: { icon: '💀', color: '#C41F3B', name: 'Death Knight' },
            DRUID: { icon: '🐻', color: '#FF7D0A', name: 'Druid' },
            HUNTER: { icon: '🏹', color: '#ABD473', name: 'Hunter' },
            MAGE: { icon: '🔮', color: '#69CCF0', name: 'Mage' },
            PALADIN: { icon: '⚖️', color: '#F58CBA', name: 'Paladin' },
            PRIEST: { icon: '⛪', color: '#FFFFFF', name: 'Priest' },
            ROGUE: { icon: '🗡️', color: '#FFF569', name: 'Rogue' },
            SHAMAN: { icon: '🌊', color: '#0070DE', name: 'Shaman' },
            WARLOCK: { icon: '👿', color: '#9482C9', name: 'Warlock' },
            WARRIOR: { icon: '⚔️', color: '#C79C6E', name: 'Warrior' }
        };
        return classes[className] || { icon: '❓', color: '#888888', name: className };
    }

    render() {
        const tbody = document.getElementById('roster-body');
        const emptyState = document.getElementById('roster-empty');
        const tableContainer = document.querySelector('.roster-table-container');

        if (this.filteredData.length === 0) {
            tbody.innerHTML = '';
            tableContainer.style.display = 'none';
            emptyState.style.display = 'block';
            this.updateStats();
            return;
        }

        tableContainer.style.display = 'block';
        emptyState.style.display = 'none';

        tbody.innerHTML = this.filteredData.map(member => this.renderMember(member)).join('');

        // Add click handlers for expandable rows
        tbody.querySelectorAll('.main-row').forEach(row => {
            row.addEventListener('click', (e) => {
                // Don't toggle if clicking on a link or button
                if (e.target.closest('a, button')) return;
                const name = row.dataset.name;
                this.toggleExpand(name);
            });
        });

        this.updateStats();
    }

    renderMember(member) {
        const info = this.getClassInfo(member.class);
        const isExpanded = this.expandedMains.has(member.name);
        const hasAlts = member.alts && member.alts.length > 0;
        const isMain = member.isMain === true;
        const typeLabel = isMain ? I18n.t('guildRoster.mainCharacter') : I18n.t('guildRoster.alts');
        const typeClass = isMain ? 'type-main' : 'type-alt';

        // For mains: show officerNote as-is
        // For alts: officerNote already contains "Main: X" format
        const officerNoteDisplay = this.escapeHtml(member.officerNote || '-');

        let html = `
            <tr class="main-row ${hasAlts ? 'has-alts' : ''} ${isMain ? '' : 'alt-row'}" data-name="${member.name}" style="cursor: ${hasAlts ? 'pointer' : 'default'};">
                <td class="col-expand">
                    ${hasAlts ? `<span class="expand-icon">${isExpanded ? '▼' : '▶'}</span>` : ''}
                </td>
                <td class="col-class">
                    <span class="class-icon" style="color: ${info.color};" title="${info.name}">${info.icon}</span>
                    <span class="class-name" style="color: ${info.color};">${I18n.t('classes.' + member.class.toLowerCase()) || info.name}</span>
                </td>
                <td class="col-name">
                    <strong>${this.escapeHtml(member.name)}</strong>
                    ${isMain ? '<span class="main-badge" title="Main Character">★</span>' : ''}
                </td>
                <td class="col-level">${member.level}</td>
                <td class="col-rank">${this.escapeHtml(member.rank)}</td>
                <td class="col-type"><span class="type-badge ${typeClass}">${typeLabel}</span></td>
                <td class="col-note">${this.escapeHtml(member.publicNote || '-')}</td>
                <td class="col-officer">${officerNoteDisplay}</td>
            </tr>
        `;

        // Add alt rows if expanded (only for mains with alts)
        if (isMain && hasAlts && isExpanded) {
            member.alts.forEach(alt => {
                const altInfo = this.getClassInfo(alt.class);
                const altTypeLabel = I18n.t('guildRoster.alts');
                const altTypeClass = 'type-alt';
                const altOfficerNote = this.escapeHtml(alt.officerNote || '-');

                html += `
                    <tr class="alt-row" style="background: var(--bg-tertiary);">
                        <td class="col-expand"></td>
                        <td class="col-class">
                            <span class="class-icon" style="color: ${altInfo.color}; opacity: 0.8;" title="${altInfo.name}">${altInfo.icon}</span>
                            <span class="class-name" style="color: ${altInfo.color}; opacity: 0.8;">${I18n.t('classes.' + alt.class.toLowerCase()) || altInfo.name}</span>
                        </td>
                        <td class="col-name">
                            <span class="alt-label">↳ </span>${this.escapeHtml(alt.name)}
                        </td>
                        <td class="col-level">${alt.level || 80}</td>
                        <td class="col-rank">${this.escapeHtml(alt.rank || 'Member')}</td>
                        <td class="col-type"><span class="type-badge ${altTypeClass}">${altTypeLabel}</span></td>
                        <td class="col-note">${this.escapeHtml(alt.publicNote || '-')}</td>
                        <td class="col-officer">${altOfficerNote}</td>
                    </tr>
                `;
            });
        }

        return html;
    }

    toggleExpand(name) {
        if (this.expandedMains.has(name)) {
            this.expandedMains.delete(name);
        } else {
            this.expandedMains.add(name);
        }
        this.render();
    }

    updateStats() {
        const mains = this.rosterData.filter(m => m.isMain === true);
        const total = mains.length;

        document.getElementById('total-members').textContent = total;
    }

    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }
}

// Initialize when DOM is ready
let guildRoster;

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        guildRoster = new GuildRoster();
    });
} else {
    guildRoster = new GuildRoster();
}

// Export for global access
window.GuildRoster = GuildRoster;
window.guildRoster = guildRoster;