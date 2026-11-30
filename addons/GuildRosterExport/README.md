# GuildRosterExport - WoW 3.3.5a Addon

Exports your guild roster to JSON format for import into the [WoW 3.3.5a Guides Guild Roster page](https://brannik.github.io/pages/guild/roster.html).

## Installation

1. Copy the `GuildRosterExport` folder to your WoW AddOns directory:
   ```
   Interface/AddOns/GuildRosterExport/
   ```

2. Restart WoW or reload UI (`/reload`)

3. The addon will create a `GuildRosterExport.lua` file in your SavedVariables folder

## Usage

### Opening the Addon
- **Minimap Button** - Click the note icon on your minimap (Alt+drag to move)
- **Slash Commands**:
  - `/gre` or `/gre show` - Open the export window
  - `/gre hide` - Close the window
  - `/gre export` - Refresh and export
  - `/grx` - Alternative short command

### Export Window
1. Open with `/gre` or click the minimap button
2. Configure options:
   - **Include alts from officer note** - Parses "Alts: Name (CLASS)" from officer notes
   - **Mains only** - Export only main characters (ignores alts)
   - **Auto-refresh** - Automatically updates when guild roster changes
3. Click **Refresh** to generate JSON
4. JSON is automatically highlighted - press **Ctrl+C** to copy
5. Paste into the [Guild Roster Admin page](https://brannik.github.io/pages/guild/roster.html?admin=true)

### Officer Note Format
The addon supports multiple formats:

**Standard format:**
```
Alts: AltName1 (MAGE), AltName2 (PRIEST)
```
Or:
```
Alt: AltName1 (MAGE), AltName2 (PRIEST)
```

**QuickDKP v2 format:**
```
DKP: 123.45 | Alts: AltName1 (MAGE), AltName2 (PRIEST)
```

**Pipe-separated format:**
```
123.45 | Alts: AltName1 (MAGE), AltName2 (PRIEST)
```

**Mixed with other text:**
```
Some note here | Alts: AltName1 (MAGE) | End
```

The parser extracts everything after `Alts:` or `Alt:` and parses `Name (CLASS)` patterns separated by commas.

Valid classes: DEATHKNIGHT, DRUID, HUNTER, MAGE, PALADIN, PRIEST, ROGUE, SHAMAN, WARLOCK, WARRIOR

### JSON Output Format
```json
[
  {
    "name": "CharacterName",
    "class": "DEATHKNIGHT",
    "level": 80,
    "rank": "Guild Master",
    "publicNote": "Main Tank",
    "officerNote": "Alts: AltName1 (MAGE), AltName2 (PRIEST)",
    "isMain": true,
    "alts": [
      { "name": "AltName1", "class": "MAGE", "level": 80 },
      { "name": "AltName2", "class": "PRIEST", "level": 80 }
    ]
  }
]
```

### Importing to Website
1. Open the [Guild Roster page](https://brannik.github.io/pages/guild/roster.html?admin=true)
2. Click "Select JSON File" or drag & drop the exported JSON
3. Preview the data
4. Click "Confirm Import"

### Auto-Refresh
Enable "Auto-refresh on roster update" to automatically update the JSON when:
- Guild roster changes (members join/leave, rank changes)
- You open the guild panel
- Guild info updates

## Requirements
- WoW 3.3.5a (WotLK Classic)
- Must be in a guild
- Requires guild roster permission to view officer notes

## Troubleshooting
- **"/gre command not found"**
  - Enable "Load out of date addons" in character select screen (Addons button → check box)
  - Ensure folder is named exactly `GuildRosterExport` (case-sensitive on Linux/Mac)
  - Type `/reload` after installation
  - Check for conflicts: type `/gre` in chat - if another addon uses it, use `/grx` instead

- **"You are not in a guild!"** - Join a guild first
- **"Guild roster is empty!"** - Open the guild panel (J) to load roster
- **No alts showing** - Check officer note format matches exactly
- **JSON not copying** - WoW doesn't allow clipboard access; use Ctrl+C after text is highlighted

## Files
- `GuildRosterExport.toc` - Addon metadata
- `GuildRosterExport.lua` - Main addon logic
- `README.md` - This file

## License
MIT License - Feel free to modify and distribute.