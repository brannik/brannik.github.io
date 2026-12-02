/**
 * WoW 3.3.5a Guides - Internationalization System
 * Supports English (default) and Bulgarian
 */

const I18n = {
    currentLang: 'en',
    translations: {
        en: {},
        bg: {}
    },

    // Initialize i18n system
    init() {
        // Get saved language or default to English
        const savedLang = localStorage.getItem('wowguides_lang') || 'en';
        this.setLanguage(savedLang);

        // Create language switcher if it doesn't exist
        this.createLanguageSwitcher();

        // Translate page on load
        document.addEventListener('DOMContentLoaded', () => {
            this.translatePage();
        });
    },

    // Set current language
    setLanguage(lang) {
        if (this.translations[lang]) {
            this.currentLang = lang;
            localStorage.setItem('wowguides_lang', lang);
            document.documentElement.lang = lang;
            this.updateLanguageSwitcher();
            this.translatePage();
        }
    },

    // Get translation for key
    t(key, params = {}) {
        const keys = key.split('.');
        let result = this.translations[this.currentLang];

        for (const k of keys) {
            if (result && typeof result === 'object' && k in result) {
                result = result[k];
            } else {
                // Fallback to English
                result = this.translations.en;
                for (const k2 of keys) {
                    if (result && typeof result === 'object' && k2 in result) {
                        result = result[k2];
                    } else {
                        return key; // Return key if not found
                    }
                }
                break;
            }
        }

        // Replace parameters
        if (typeof result === 'string') {
            return result.replace(/\{\{(\w+)\}\}/g, (match, param) => params[param] || match);
        }

        return result || key;
    },

    // Translate entire page
    translatePage() {
        // Elements with data-i18n attribute
        document.querySelectorAll('[data-i18n]').forEach(el => {
            const key = el.getAttribute('data-i18n');
            const translation = this.t(key);
            if (translation !== key) {
                if (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA') {
                    el.placeholder = translation;
                } else {
                    el.textContent = translation;
                }
            }
        });

        // Elements with data-i18n-html attribute (for HTML content)
        document.querySelectorAll('[data-i18n-html]').forEach(el => {
            const key = el.getAttribute('data-i18n-html');
            const translation = this.t(key);
            if (translation !== key) {
                el.innerHTML = translation;
            }
        });

        // Update language switcher
        this.updateLanguageSwitcher();
    },

    // Create language switcher UI
    createLanguageSwitcher() {
        // Check if already exists
        if (document.getElementById('lang-switcher')) return;

        const switcher = document.createElement('div');
        switcher.id = 'lang-switcher';
        switcher.className = 'lang-switcher';
        switcher.innerHTML = `
            <button class="lang-btn" data-lang="en" aria-label="English">
                <span class="lang-flag">🇺🇸</span>
                <span class="lang-name">EN</span>
            </button>
            <button class="lang-btn" data-lang="bg" aria-label="Български">
                <span class="lang-flag">🇧🇬</span>
                <span class="lang-name">BG</span>
            </button>
        `;

        // Add styles
        const style = document.createElement('style');
        style.textContent = `
            .lang-switcher {
                position: fixed;
                top: 80px;
                right: 20px;
                z-index: 1001;
                display: flex;
                gap: 4px;
                background: var(--bg-card, #1E1E1E);
                border: 1px solid var(--border-color, #3A352A);
                border-radius: 8px;
                padding: 4px;
                box-shadow: var(--shadow-md, 0 4px 12px rgba(0,0,0,0.4));
            }
            .lang-btn {
                display: flex;
                align-items: center;
                gap: 6px;
                padding: 8px 12px;
                background: transparent;
                border: none;
                border-radius: 4px;
                color: var(--text-secondary, #B8A992);
                font-size: 0.85rem;
                font-weight: 600;
                cursor: pointer;
                transition: all 150ms ease;
            }
            .lang-btn:hover {
                background: var(--bg-tertiary, #242424);
                color: var(--wow-gold, #FFD700);
            }
            .lang-btn.active {
                background: linear-gradient(135deg, var(--wow-gold) 0%, var(--wow-gold-dark) 100%);
                color: var(--bg-primary, #0D0D0D);
            }
            .lang-flag {
                font-size: 1rem;
            }
            @media (max-width: 768px) {
                .lang-switcher {
                    top: auto;
                    bottom: 20px;
                    right: 20px;
                }
            }
        `;
        document.head.appendChild(style);

        // Add click handlers
        switcher.querySelectorAll('.lang-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                this.setLanguage(btn.dataset.lang);
            });
        });

        document.body.appendChild(switcher);
    },

    // Update language switcher active state
    updateLanguageSwitcher() {
        document.querySelectorAll('.lang-btn').forEach(btn => {
            btn.classList.toggle('active', btn.dataset.lang === this.currentLang);
        });
    },

    // Add translation key to element
    addTranslation(element, key, isHtml = false) {
        if (isHtml) {
            element.setAttribute('data-i18n-html', key);
        } else {
            element.setAttribute('data-i18n', key);
        }
    }
};

// English translations (base)
I18n.translations.en = {
    // Home page
    home: {
        popularGuides: 'Popular Guides',
        features: {
            bossTactics: 'Detailed encounter strategies for all WotLK raids including ICC, Ulduar, ToC, Naxxramas, and more.',
            classGuides: 'Comprehensive guides for all 10 classes covering specs, rotations, talents, and playstyles.',
            bisLists: 'Best-in-slot gear lists for every spec, organized by phase and difficulty.',
            macros: 'Ready-to-use macros for all classes - PvE, PvP, and quality of life.',
            weakauras: 'Import strings for essential WeakAuras - tracking, alerts, and UI enhancements.',
            guildRoster: 'Guild roster with main characters and alts, class info, and notes.'
        }
    },

    // Navigation
    nav: {
        home: 'Home',
        bossTactics: 'Boss Tactics',
        classGuides: 'Class Guides',
        bisLists: 'BiS Lists',
        macros: 'Macros',
        weakauras: 'WeakAuras',
        guildRoster: 'Guild Roster'
    },

    // Raids
    raids: {
        icecrownCitadel: 'Icecrown Citadel',
        ulduar: 'Ulduar',
        trialOfTheCrusader: 'Trial of the Crusader',
        naxxramas: 'Naxxramas',
        obsidianSanctum: 'Obsidian Sanctum',
        eyeOfEternity: 'Eye of Eternity',
        vaultOfArchavon: 'Vault of Archavon',
        onyxiasLair: 'Onyxia\'s Lair',
        rubySanctum: 'Ruby Sanctum'
    },

    // Classes
    classes: {
        deathknight: 'Death Knight',
        druid: 'Druid',
        hunter: 'Hunter',
        mage: 'Mage',
        paladin: 'Paladin',
        priest: 'Priest',
        rogue: 'Rogue',
        shaman: 'Shaman',
        warlock: 'Warlock',
        warrior: 'Warrior'
    },

    // Specs
    specs: {
        blood: 'Blood',
        frost: 'Frost',
        unholy: 'Unholy',
        balance: 'Balance',
        feral: 'Feral',
        restoration: 'Restoration',
        beastMastery: 'Beast Mastery',
        marksmanship: 'Marksmanship',
        survival: 'Survival',
        arcane: 'Arcane',
        fire: 'Fire',
        holy: 'Holy',
        protection: 'Protection',
        retribution: 'Retribution',
        discipline: 'Discipline',
        shadow: 'Shadow',
        assassination: 'Assassination',
        combat: 'Combat',
        subtlety: 'Subtlety',
        elemental: 'Elemental',
        enhancement: 'Enhancement',
        affliction: 'Affliction',
        demonology: 'Demonology',
        destruction: 'Destruction',
        arms: 'Arms',
        fury: 'Fury',
        tank: 'Tank',
        dps: 'DPS',
        healer: 'Healer',
        ranged: 'Ranged',
        melee: 'Melee'
    },

    // Common UI
    common: {
        loading: 'Loading...',
        copy: 'Copy',
        copied: 'Copied!',
        close: 'Close',
        expand: 'Expand',
        collapse: 'Collapse',
        search: 'Search',
        filter: 'Filter',
        clear: 'Clear',
        save: 'Save',
        cancel: 'Cancel',
        confirm: 'Confirm',
        delete: 'Delete',
        edit: 'Edit',
        view: 'View',
        back: 'Back',
        next: 'Next',
        previous: 'Previous',
        page: 'Page',
        of: 'of',
        results: 'results',
        noResults: 'No results found',
        error: 'Error',
        success: 'Success',
        warning: 'Warning',
        info: 'Info',
        quickReference: 'Quick Reference',
        raidLockouts: 'Raid Lockouts',
        lockoutIccRs: 'ICC & RS: Separate 10/25 Normal & Heroic lockouts',
        lockout1025: '10/25 Normal & Heroic share lockout',
        lockoutNormalHeroic: 'Normal & Heroic share lockout',
        lockoutVoA: 'VoA: 10/25 share lockout',
        difficultyProgression: 'Difficulty Progression',
        progEntry: 'Entry: Naxx 10/25, OS 10/25, EoE 10/25',
        progIntermediate: 'Intermediate: Ulduar 10/25, ToC 10/25',
        progGearCheck: 'Gear Check: ToC 25 Heroic, Ony 25',
        progProgression: 'Progression: ICC 10/25 Normal',
        progFinal: 'Final: ICC 25 Heroic, RS 10/25 Heroic',
        keyMechanics: 'Key Mechanics per Raid',
        mechIccBuff: 'ICC: Zone-wide buff (5-30%)',
        mechUlduarHard: 'Ulduar: Hard modes via mechanics',
        mechTocFaction: 'ToC: Faction Champions, Twins',
        mechVehicle: 'Vehicle: Flame Leviathan, Gunship',
        mechSarth3D: 'Sarth 3D: Three drakes up'
    },

    // Boss pages
    boss: {
        phase: 'Phase',
        transition: 'Transition',
        mechanics: 'Key Mechanics',
        strategy: 'Strategy Tips',
        spells: 'Important Spells',
        positions: 'Player Positions',
        loot: 'Notable Loot',
        normal: 'Normal',
        heroic: 'Heroic',
        difficulty: 'Difficulty',
        adds: 'Adds',
        enrage: 'Enrage',
        cooldown: 'Cooldown',
        interrupt: 'Interrupt',
        dispel: 'Dispel',
        move: 'Move',
        stack: 'Stack',
        spread: 'Spread',
        kite: 'Kite',
        tank: 'Tank',
        healer: 'Healer',
        dps: 'DPS',
        raid: 'Raid',
        mythic: 'Mythic'
    },

    // Spell types
    spellTypes: {
        magic: 'Magic',
        physical: 'Physical',
        shadow: 'Shadow',
        fire: 'Fire',
        frost: 'Frost',
        nature: 'Nature',
        heal: 'Healing',
        cc: 'Crowd Control',
        tank: 'Tank',
        raid: 'Raid-wide'
    },

    // Class guides
    classGuide: {
        talentBuild: 'Talent Build',
        rotation: 'Rotation / Priority',
        statPriority: 'Stat Priority',
        cooldowns: 'Cooldowns',
        keyUtility: 'Key Utility',
        races: 'Races',
        professions: 'Professions',
        general: 'General',
        glyph: 'Glyph',
        gem: 'Gem',
        enchant: 'Enchant',
        meta: 'Meta Gem'
    },

    // BiS
    bis: {
        preRaid: 'Pre-Raid / Normal',
        heroic: 'Heroic (25H)',
        absoluteBis: 'Absolute BiS',
        gemEnchant: 'Gem / Enchant',
        slot: 'Slot',
        weapon: 'Weapon',
        mainHand: 'Main Hand',
        offHand: 'Off Hand',
        ranged: 'Ranged',
        trinket: 'Trinket',
        ring: 'Ring',
        neck: 'Neck',
        back: 'Back',
        wrist: 'Wrist',
        hands: 'Hands',
        waist: 'Waist',
        legs: 'Legs',
        feet: 'Feet',
        head: 'Head',
        shoulders: 'Shoulders',
        chest: 'Chest',
        notes: 'Important Notes',
        hitCap: 'Hit / Expertise Caps',
        gemming: 'Gemming',
        arpCap: 'ArP Cap',
        setBonuses: 'Set Bonuses',
        simulationcraft: 'SimulationCraft'
    },

    // Macros
    macros: {
        general: 'General / QoL',
        pve: 'PvE / Raid',
        pvp: 'PvP / Arena',
        classSpecific: 'Class Specific',
        howToUse: 'How to Use Macros',
        openMacro: 'Open Macro Window',
        createNew: 'Create New',
        bindKey: 'Bind a Key',
        macroLimits: 'Macro Limits',
        characterLimit: '255 character limit per macro',
        globalMacros: '18 global macros + 18 per character',
        showTooltip: 'Use #showtooltip for tooltip display',
        castSequence: 'Use /castsequence for rotation macros'
    },

    // WeakAuras
    weakauras: {
        howToImport: 'How to Import WeakAuras',
        installAddon: 'Install WeakAuras AddOn',
        openOptions: 'Open WeakAuras',
        importString: 'Import String',
        configure: 'Configure',
        general: 'General / All Classes',
        bossEncounters: 'Boss Encounters',
        classSpecific: 'Class Specific',
        utility: 'Utility / UI',
        importStringLabel: 'Copy Import String',
        resources: 'Additional Resources'
    },

    // Guild Roster
    guildRoster: {
        title: 'Guild Roster',
        subtitle: 'Main characters with alts',
        mainCharacter: 'Main Character',
        alts: 'Alts',
        class: 'Class',
        name: 'Name',
        publicNote: 'Public Note',
        officerNote: 'Officer Note',
        level: 'Level',
        rank: 'Rank',
        type: 'Type',
        noAlts: 'No alts',
        expandAll: 'Expand All',
        collapseAll: 'Collapse All',
        searchPlaceholder: 'Search by name, class, or note...',
        totalMembers: 'Total Members',
        lastUpdated: 'Last Updated',
        uploadSuccess: 'Roster updated successfully!',
        adminTitle: 'Admin: Upload Roster JSON',
        adminDesc: 'Upload a JSON file exported from the guild roster addon.',
        selectFile: 'Select JSON File',
        dragDrop: 'Drag & drop or click to select',
        preview: 'Preview',
        confirmImport: 'Confirm Import',
        cancel: 'Cancel'
    },

    // Footer
    footer: {
        notAffiliated: 'Not affiliated with Blizzard Entertainment.',
        trademarks: 'World of Warcraft® and Blizzard Entertainment® are trademarks of Blizzard Entertainment, Inc.',
        copyright: '© 2025 WoW 3.3.5a Guides.'
    }
};

// Bulgarian translations
I18n.translations.bg = {
    // Home page
    home: {
        popularGuides: 'Популярни Водъчи',
        features: {
            bossTactics: 'Детайлни стратегии за всички WotLK рейдове включително ICC, Ulduar, ToC, Naxxramas и други.',
            classGuides: 'Обхватни водъчи за всички 10 класа, обхващащи спекулации, ротации, таланти и стил на игра.',
            bisLists: 'Най-добри слотове за екип за всяка спекулация, организирани по фази и трудност.',
            macros: 'Готови макроси за всички класове - PvE, PvP и качество на живот.',
            weakauras: 'Импорт стрингове за съществени WeakAuras - проследяване, известия и UI подобрения.',
            guildRoster: 'Гилдски ростър с главни персонажи и алтове, клас информация и бележки.'
        }
    },

    // Navigation
    nav: {
        home: 'Начало',
        bossTactics: 'Тактики за босове',
        classGuides: 'Водъч за класове',
        bisLists: 'BiS Листи',
        macros: 'Макроси',
        weakauras: 'WeakAuras',
        guildRoster: 'Гилдски ростър'
    },

    // Common UI - Bulgarian additions
    common: {
        navigation: 'Навигация',
        raids: 'Рейдове',
        resources: 'Ресурси',
        view: 'Преглед',
        learnMore: 'Научете повече',
        all: 'Всички'
    },

    // Raids
    raids: {
        icecrownCitadel: 'Ледена Корона',
        ulduar: 'Улдуар',
        trialOfTheCrusader: 'Изпитание на Кръстоносца',
        naxxramas: 'Наксрамас',
        obsidianSanctum: 'Обсидианово Светилище',
        eyeOfEternity: 'Око на Вечността',
        vaultOfArchavon: 'Скрийница на Арчавон',
        onyxiasLair: 'Логово на Ониксия',
        rubySanctum: 'Рубиново Светилище'
    },

    // Classes
    classes: {
        deathknight: 'Рыцар на Смъртта',
        druid: 'Друид',
        hunter: 'Ловец',
        mage: 'Маг',
        paladin: 'Паладин',
        priest: 'Свещеник',
        rogue: 'Разбойник',
        shaman: 'Шаман',
        warlock: 'Чародей',
        warrior: 'Воин'
    },

    // Specs
    specs: {
        blood: 'Кръв',
        frost: 'Студ',
        unholy: 'Нечист',
        balance: 'Баланс',
        feral: 'Див',
        restoration: 'Възстановяване',
        beastMastery: 'Майсторство на Звяра',
        marksmanship: 'Стрелец',
        survival: 'Изживяване',
        arcane: 'Тайна',
        fire: 'Огън',
        holy: 'Светъл',
        protection: 'Защита',
        retribution: 'Възмездие',
        discipline: 'Дисциплина',
        shadow: 'Сянка',
        assassination: 'Убийство',
        combat: 'Бой',
        subtlety: 'Изтънченост',
        elemental: 'Стихийен',
        enhancement: 'Подобрение',
        affliction: 'Страдание',
        demonology: 'Демонология',
        destruction: 'Разрушение',
        arms: 'Оръжие',
        fury: 'Ярост',
        tank: 'Тънк',
        dps: 'DPS',
        healer: 'Хилър',
        ranged: 'Далечен',
        melee: 'Ближък'
    },

    // Common UI
    common: {
        loading: 'Зареждане...',
        copy: 'Копирай',
        copied: 'Копирано!',
        close: 'Затвори',
        expand: 'Разгъни',
        collapse: 'Сгъни',
        search: 'Търси',
        filter: 'Филтър',
        clear: 'Изчисти',
        save: 'Запази',
        cancel: 'Отказ',
        confirm: 'Потвърди',
        delete: 'Изтрий',
        edit: 'Редактирай',
        view: 'Преглед',
        back: 'Назад',
        next: 'Напред',
        previous: 'Предишен',
        page: 'Страница',
        of: 'от',
        results: 'резултати',
        noResults: 'Няма намерени резултати',
        error: 'Грешка',
        success: 'Успех',
        warning: 'Предупреждение',
        info: 'Информация'
    },

    // Boss pages
    boss: {
        phase: 'Фаза',
        transition: 'Транзиция',
        mechanics: 'Ключови Механики',
        strategy: 'Стратегически Съвети',
        spells: 'Важни Спелове',
        positions: 'Позиции на Играчите',
        loot: 'Струващо се Лут',
        normal: 'Нормален',
        heroic: 'Хероичен',
        difficulty: 'Трудност',
        adds: 'Адс',
        enrage: 'Енрейдж',
        cooldown: 'Кулдаун',
        interrupt: 'Прекъсване',
        dispel: 'Диспел',
        move: 'Движи се',
        stack: 'Скупчай се',
        spread: 'Разпръскай се',
        kite: 'Кайтвай',
        tank: 'Тънк',
        healer: 'Хилър',
        dps: 'DPS',
        raid: 'Рейд',
        mythic: 'Митичен'
    },

    // Spell types
    spellTypes: {
        magic: 'Магия',
        physical: 'Физически',
        shadow: 'Сянка',
        fire: 'Огън',
        frost: 'Студ',
        nature: 'Природа',
        heal: 'Издравяване',
        cc: 'Контрол',
        tank: 'Тънк',
        raid: 'Рейд'
    },

    // Class guides
    classGuide: {
        talentBuild: 'Таланти',
        rotation: 'Ротация / Приоритет',
        statPriority: 'Приоритет на Статистики',
        cooldowns: 'Кулдауни',
        keyUtility: 'Ключова Употреба',
        races: 'Раси',
        professions: 'Професии',
        general: 'Общо',
        glyph: 'Глиф',
        gem: 'Драголин',
        enchant: 'Чар',
        meta: 'Мета Драголин'
    },

    // BiS
    bis: {
        preRaid: 'Преди Рейд / Нормален',
        heroic: 'Хероичен (25H)',
        absoluteBis: 'Абсолютен BiS',
        gemEnchant: 'Драголин / Чар',
        slot: 'Слот',
        weapon: 'Оръжие',
        mainHand: 'Главна Ръка',
        offHand: 'Втора Ръка',
        ranged: 'Далечен',
        trinket: 'Аксесоар',
        ring: 'Пръстен',
        neck: 'Гръвна',
        back: 'Капак',
        wrist: 'Ръкav',
        hands: 'Ръкавици',
        waist: 'Каиш',
        legs: 'Панталони',
        feet: 'Ботии',
        head: 'Шлем',
        shoulders: 'Рамене',
        chest: 'Гърди',
        notes: 'Важни Бележки',
        hitCap: 'Хит / Експерт Капове',
        gemming: 'Сокетване',
        arpCap: 'ArP Cap',
        setBonuses: 'Сет Бонуси',
        simulationcraft: 'SimulationCraft'
    },

    // Macros
    macros: {
        general: 'Общи / QoL',
        pve: 'PvE / Рейд',
        pvp: 'PvP / Арена',
        classSpecific: 'Класс специфични',
        howToUse: 'Как да използвате макросите',
        openMacro: 'Отворете прозореца за макроси',
        createNew: 'Създайте нов',
        bindKey: 'Закачете клавиш',
        macroLimits: 'Ограничения на макросите',
        characterLimit: 'Лимит от 255 символа на макрос',
        globalMacros: '18 глобални макроса + 18 на персонаж',
        showTooltip: 'Използвайте #showtooltip за tooltip',
        castSequence: 'Използвайте /castsequence за ротация'
    },

    // WeakAuras
    weakauras: {
        howToImport: 'Как да импортирате WeakAuras',
        installAddon: 'Инсталирайте WeakAuras AddOn',
        openOptions: 'Отворете WeakAuras',
        importString: 'Импортирайте Стринга',
        configure: 'Конфигурирайте',
        general: 'Общи / Всички класове',
        bossEncounters: 'Бос битки',
        classSpecific: 'Класс специфични',
        utility: 'Употреба / UI',
        importStringLabel: 'Копирай Импорт Стринг',
        resources: 'Допълнителни Ресурси'
    },

    // Guild Roster
    guildRoster: {
        title: 'Гилдски Ростър',
        subtitle: 'Главни персонажи с алтове',
        mainCharacter: 'Главен Персонаж',
        alts: 'Алтове',
        class: 'Клас',
        name: 'Име',
        publicNote: 'Публична Бележка',
        officerNote: 'Офицерска Бележка',
        level: 'Ниво',
        rank: 'Ранг',
        type: 'Тип',
        noAlts: 'Няма алтове',
        expandAll: 'Разгъни Всички',
        collapseAll: 'Сгъни Всички',
        searchPlaceholder: 'Търси по име, клас или бележка...',
        totalMembers: 'Общо Членове',
        lastUpdated: 'Последно Обновен',
        uploadSuccess: 'Ростърът е успешно обновен!',
        adminTitle: 'Админ: Качи Ростър JSON',
        adminDesc: 'Качете JSON файл експортиран от аддона за гилдски ростър.',
        selectFile: 'Изберете JSON файл',
        dragDrop: 'Драг &.Drop или кликнете за избор',
        preview: 'Преглед',
        confirmImport: 'Потвърди Импорт',
        cancel: 'Отказ'
    },

    // Footer
    footer: {
        notAffiliated: 'Не е афилирано с Blizzard Entertainment.',
        trademarks: 'World of Warcraft® и Blizzard Entertainment® са търговски марки на Blizzard Entertainment, Inc.',
        copyright: '© 2025 WoW 3.3.5a Guides.'
    }
};

// Auto-initialize
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => I18n.init());
} else {
    I18n.init();
}

// Export for use in other scripts
window.I18n = I18n;