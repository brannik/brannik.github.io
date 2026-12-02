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
        // Use absolute path from server root
        return '/guild-roster.json';
    }

    async init() {
        console.log('GuildRoster init() called');
        try {
            // Load roster data
            await this.loadRoster();
            console.log('loadRoster completed, rosterData length:', this.rosterData.length);

            // Setup event listeners
            this.setupEventListeners();

            // Initial render
            this.applyFilters();
            console.log('applyFilters completed, filteredData length:', this.filteredData.length);
            this.render();
            console.log('render completed');

            // Check for admin mode
            this.checkAdminMode();
        } catch (error) {
            console.error('Error in GuildRoster init:', error);
        }
    }

    async loadRoster() {
        try {
            console.log('Loading roster from:', this.rosterFile);
            // Try to load from localStorage first (for admin uploads)
            const savedRoster = localStorage.getItem('guild_roster_data');
            if (savedRoster) {
                console.log('Loaded from localStorage');
                this.rosterData = JSON.parse(savedRoster);
                this.updateLastUpdated();
                return;
            }

            // Otherwise load from JSON file
            console.log('Fetching from:', this.rosterFile);
            const response = await fetch(this.rosterFile);
            console.log('Fetch response status:', response.status, response.ok);
            if (response.ok) {
                this.rosterData = await response.json();
                console.log('Loaded roster data:', this.rosterData.length, 'members');
                this.updateLastUpdated();
            } else {
                // Load sample data if no file exists
                console.log('Fetch failed, loading sample data');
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
            },
            {
                "name": "Illidanrog",
                "class": "ROGUE",
                "level": 80,
                "rank": "Raider",
                "publicNote": "Combat DPS",
                "officerNote": "Core DPS - Rogue",
                "isMain": true,
                "alts": [
                    { "name": "Illidandk", "class": "DEATHKNIGHT", "level": 80, "rank": "Member", "publicNote": "Unholy DPS", "officerNote": "Main: Illidanrog" }
                ]
            },
            {
                "name": "Malfuriondru",
                "class": "DRUID",
                "level": 80,
                "rank": "Raider",
                "publicNote": "Resto/Feral",
                "officerNote": "Flex Healer/DPS",
                "isMain": true,
                "alts": []
            },
            {
                "name": "Guldanlock",
                "class": "WARLOCK",
                "level": 80,
                "rank": "Raider",
                "publicNote": "Destruction DPS",
                "officerNote": "Core DPS - Warlock",
                "isMain": true,
                "alts": [
                    { "name": "Guldanpri", "class": "PRIEST", "level": 80, "rank": "Member", "publicNote": "Shadow DPS", "officerNote": "Main: Guldanlock" }
                ]
            },
            {
                "name": "Velenheal",
                "class": "PRIEST",
                "level": 80,
                "rank": "Raider",
                "publicNote": "Holy/Discipline Healer",
                "officerNote": "Backup Healer",
                "isMain": true,
                "alts": []
            },
            {
                "name": "Grommashw",
                "class": "WARRIOR",
                "level": 80,
                "rank": "Officer",
                "publicNote": "Arms/Fury DPS",
                "officerNote": "Melee Lead",
                "isMain": true,
                "alts": [
                    { "name": "Grommashdk", "class": "DEATHKNIGHT", "level": 80, "rank": "Member", "publicNote": "Frost DPS", "officerNote": "Main: Grommashw" }
                ]
            }
        ];
        this.updateLastUpdated();
    }

    updateLastUpdated() {
        const now = new Date();
        const options = { year: 'numeric', month: '2-digit', day: '2-digit' };
        const formatted = now.toLocaleDateString('en-US', options);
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
        const uploadArea = document.query('.upload-area');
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
        // Class icons from assets/wow_icons/static/icons folder
        // Format: class_<classname>.jpg
        const classIcons = {
            DEATHKNIGHT: { icon: 'class_deathknight.jpg', color: '#C41F3B', name: 'Death Knight' },
            DRUID: { icon: 'class_druid.jpg', color: '#FF7D0A', name: 'Druid' },
            HUNTER: { icon: 'class_hunter.jpg', color: '#ABD473', name: 'Hunter' },
            MAGE: { icon: 'class_mage.jpg', color: '#69CCF0', name: 'Mage' },
            PALADIN: { icon: 'class_paladin.jpg', color: '#F58CBA', name: 'Paladin' },
            PRIEST: { icon: 'class_priest.jpg', color: '#FFFFFF', name: 'Priest' },
            ROGUE: { icon: 'class_rogue.jpg', color: '#FFF569', name: 'Rogue' },
            SHAMAN: { icon: 'class_shaman.jpg', color: '#0070DE', name: 'Shaman' },
            WARLOCK: { icon: 'class_warlock.jpg', color: '#9482C9', name: 'Warlock' },
            WARRIOR: { icon: 'class_warrior.jpg', color: '#C79C6E', name: 'Warrior' }
        };
        const classData = classIcons[className];
        if (classData) {
            return {
                icon: classData.icon,
                color: classData.color,
                name: classData.name
            };
        }
        // Fallback
        return {
            icon: 'class_deathknight.jpg',
            color: '#C41F3B',
            name: 'Death Knight'
        };
    }

    render() {
        const tbody = document.getElementById('roster-body');
        const emptyState = document.getElementById('roster-empty');
        const tableContainer = document.querySelector('.roster-table-container');

        if (this.filteredData.length === 0) {
            tbody.innerHTML = '';
            tableContainer.style.display = 'none';
            emptyState.style.display = 'block';
            this.updateLastUpdated();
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

        this.updateLastUpdated();
    }

    renderMember(member) {
        const info = this.getClassInfo(member.class);
        const isExpanded = this.expandedMains.has(member.name);
        const hasAlts = member.alts && member.alts.length > 0;
        const isMain = member.isMain === true;

        // Build class icon HTML using actual class icon images from assets/wow_icons/static/
        const iconPath = `/assets/wow_icons/static/icons/${info.icon}`;
        const iconHtml = `<img class="class-icon-img" src="${iconPath}" alt="${info.name}" style="width: 28px; height: 28px; vertical-align: middle; border-radius: 4px;">`;

        let html = `
            <tr class="main-row ${hasAlts ? 'has-alts' : ''} ${isMain ? '' : 'alt-row'}" data-name="${member.name}" style="cursor: ${hasAlts ? 'pointer' : 'default'};">
                <td class="col-expand">
                    ${hasAlts ? `<span class="expand-icon">${isExpanded ? '▼' : '▶'}</span>` : ''}
                </td>
                <td class="col-class">
                    ${iconHtml}
                </td>
                <td class="col-name">
                    <strong style="color: ${info.color}">${this.escapeHtml(member.name)}</strong>
                </td>
                <td class="col-level">${member.level}</td>
                <td class="col-rank">${this.escapeHtml(member.rank)}</td>
                <td class="col-type"><span class="type-badge type-main">${I18n.t('guildRoster.mainCharacter')}</span></td>
                <td class="col-note">${this.escapeHtml(member.publicNote || '-')}</td>
                <td class="col-officer">${this.escapeHtml(member.officerNote || '-')}</td>
            </tr>
        `;

        // Add alt rows if expanded (only for mains with alts)
        if (isMain && hasAlts && isExpanded) {
            member.alts.forEach(alt => {
                const altInfo = this.getClassInfo(alt.class);
                const altOfficerNote = this.escapeHtml(alt.officerNote || '-');
                const altIconPath = `/assets/wow_icons/static/icons/${altInfo.icon}`;
                const altIconHtml = `<img class="class-icon-img" src="${altIconPath}" alt="${altInfo.name}" style="width: 28px; height: 28px; vertical-align: middle; border-radius: 4px;">`;

                html += `
                    <tr class="alt-row" style="background: var(--bg-tertiary);">
                        <td class="col-expand"></td>
                        <td class="col-class">
                            ${altIconHtml}
                        </td>
                        <td class="col-name">
                            <span class="alt-label">↳ </span>${this.escapeHtml(alt.name)}
                        </td>
                        <td class="col-level">${alt.level || 80}</td>
                        <td class="col-rank">${this.escapeHtml(alt.rank || 'Member')}</td>
                        <td class="col-type"><span class="type-badge type-alt">${I18n.t('guildRoster.alts')}</span></td>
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

    updateLastUpdated() {
        const now = new Date();
        const options = { year: 'numeric', month: '2-digit', day: '2-digit' };
        const formatted = now.toLocaleDateString('en-US', options);
        const el = document.getElementById('last-updated');
        if (el) el.textContent = formatted;
    }

    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }
}

// Initialize when DOM is ready
let guildRoster;

function initRoster() {
    console.log('Initializing GuildRoster...');
    // Ensure I18n is initialized
    if (typeof I18n === 'undefined') {
        console.error('I18n not available, waiting...');
        setTimeout(initRoster, 100);
        return;
    }
    // Wait for I18n to be initialized (currentLang set)
    if (typeof I18n.currentLang === 'undefined') {
        console.log('I18n not yet initialized, waiting...');
        setTimeout(initRoster, 100);
        return;
    }
    console.log('I18n available and initialized, creating GuildRoster instance');
    guildRoster = new GuildRoster();
    console.log('GuildRoster initialized');
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initRoster);
} else {
    // Wait a bit for I18n to initialize if it hasn't yet
    setTimeout(initRoster, 100);
}

// Export for global access
window.GuildRoster = GuildRoster;
window.guildRoster = guildRoster;