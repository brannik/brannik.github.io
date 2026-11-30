-- GuildRosterExport - WoW 3.3.5a Addon
-- Exports guild roster to JSON for web import

local ADDON_NAME, ns = ...
ns = ns or {}

local L = {
    TITLE = "Guild Roster Export",
    EXPORT_BUTTON = "Export JSON",
    COPY_BUTTON = "Copy to Clipboard",
    CLOSE_BUTTON = "Close",
    COPIED = "Copied!",
    ERROR_NO_GUILD = "You are not in a guild!",
    ERROR_EMPTY = "Guild roster is empty!",
    REFRESH = "Refresh",
    AUTO_REFRESH = "Auto-refresh on roster update",
    INCLUDE_ALTS = "Include alts from officer note",
    MAIN_ONLY = "Mains only",
    STATUS_READY = "Ready to export",
    STATUS_COPYING = "Copying...",
    STATUS_COPIED = "Copied to clipboard!",
    STATUS_ERROR = "Error: ",
}

local MAX_OFFICER_NOTE_LENGTH = 500

-- Utility: Deep copy table
local function deepcopy(orig)
    local copy = {}
    for k, v in pairs(orig) do
        if type(v) == "table" then
            copy[k] = deepcopy(v)
        else
            copy[k] = v
        end
    end
    return copy
end

-- Utility: Escape JSON string
local function escapeJson(str)
    str = str:gsub("\\", "\\\\")
    str = str:gsub('"', '\\"')
    str = str:gsub("\n", "\\n")
    str = str:gsub("\r", "\\r")
    str = str:gsub("\t", "\\t")
    return str
end

-- Utility: Parse officer note for alts
-- Supports multiple formats:
-- 1. "Alts: AltName1 (CLASS), AltName2 (CLASS)"
-- 2. "Alt: AltName1 (CLASS), AltName2 (CLASS)"
-- 3. QuickDKP v2: "DKP: 123.45 | Alts: AltName1 (CLASS)"
-- 4. "123.45 | AltName1 (CLASS), AltName2 (CLASS)"
local function parseOfficerNote(note)
    if not note or note == "" then return {} end

    local alts = {}
    local altText = nil

    -- Try QuickDKP v2 format first: "DKP: 123.45 | Alts: ..."
    local dkp, altPart = note:match("DKP:%s*([%d%.]+)%s*|%s*[Aa]lts:%s*(.+)")
    if dkp and altPart then
        altText = altPart
    else
        -- Try standard "Alts:" or "Alt:"
        altText = note:match("[Aa]lts:%s*(.+)")
        if not altText then
            altText = note:match("[Aa]lt:%s*(.+)")
        end
        -- Try pipe-separated: "123.45 | Alts: ..."
        if not altText then
            altText = note:match("%d+%.?%d*%s*|%s*[Aa]lts:%s*(.+)")
        end
    end

    if not altText then return {} end

    -- Split by comma
    for altEntry in altText:gmatch("[^,]+") do
        altEntry = altEntry:gsub("^%s+", ""):gsub("%s+$", "")
        local name, class = altEntry:match("([^%(]+)%s*%(([^%)]+)%)")
        if name and class then
            name = name:gsub("^%s+", ""):gsub("%s+$", "")
            class = class:gsub("^%s+", ""):gsub("%s+$"):upper()
            -- Validate class
            local validClasses = {
                DEATHKNIGHT = true, DRUID = true, HUNTER = true, MAGE = true,
                PALADIN = true, PRIEST = true, ROGUE = true, SHAMAN = true,
                WARLOCK = true, WARRIOR = true
            }
            if validClasses[class] then
                table.insert(alts, { name = name, class = class })
            end
        end
    end
    return alts
end

-- Get class color
local function getClassColor(className)
    local colors = {
        DEATHKNIGHT = "C41F3B",
        DRUID = "FF7D0A",
        HUNTER = "ABD473",
        MAGE = "69CCF0",
        PALADIN = "F58CBA",
        PRIEST = "FFFFFF",
        ROGUE = "FFF569",
        SHAMAN = "0070DE",
        WARLOCK = "9482C9",
        WARRIOR = "C79C6E"
    }
    return colors[className] or "FFFFFF"
end

-- Build roster data
local function buildRosterData(includeAlts)
    local roster = {}

    if not IsInGuild() then
        return nil, L.ERROR_NO_GUILD
    end

    local numMembers = GetNumGuildMembers(true)
    if numMembers == 0 then
        return nil, L.ERROR_EMPTY
    end

    for i = 1, numMembers do
        local name, rank, rankIndex, level, class, zone, note, officerNote, online, status, classFileName = GetGuildRosterInfo(i)

        if name then
            -- Clean name (remove realm)
            local shortName = name:match("([^%-]+)")

            local member = {
                name = shortName,
                class = classFileName or class,
                level = level,
                rank = rank,
                publicNote = note or "",
                officerNote = officerNote or "",
                isMain = true,
                alts = {}
            }

            if includeAlts then
                member.alts = parseOfficerNote(officerNote or "")
            end

            table.insert(roster, member)
        end
    end

    return roster
end

-- Convert roster to JSON
local function rosterToJson(roster)
    local lines = { "[" }

    for i, member in ipairs(roster) do
        local memberLines = { "  {" }

        table.insert(memberLines, string.format('    "name": "%s",', escapeJson(member.name)))
        table.insert(memberLines, string.format('    "class": "%s",', member.class))
        table.insert(memberLines, string.format('    "level": %d,', member.level))
        table.insert(memberLines, string.format('    "rank": "%s",', escapeJson(member.rank)))
        table.insert(memberLines, string.format('    "publicNote": "%s",', escapeJson(member.publicNote)))
        table.insert(memberLines, string.format('    "officerNote": "%s",', escapeJson(member.officerNote)))
        table.insert(memberLines, string.format('    "isMain": %s,', member.isMain and "true" or "false"))

        -- Alts
        table.insert(memberLines, '    "alts": [')
        for j, alt in ipairs(member.alts) do
            local altLine = string.format('      { "name": "%s", "class": "%s", "level": %d }',
                escapeJson(alt.name), alt.class, alt.level or 80)
            if j < #member.alts then
                altLine = altLine .. ","
            end
            table.insert(memberLines, altLine)
        end
        table.insert(memberLines, '    ]')
        table.insert(memberLines, '  }')

        local memberStr = table.concat(memberLines, "\n")
        if i < #roster then
            memberStr = memberStr .. ","
        end
        table.insert(lines, memberStr)
    end

    table.insert(lines, "]")
    return table.concat(lines, "\n")
end

-- Create UI Frame
local function createUI()
    if ns.frame then return ns.frame end

    local frame = CreateFrame("Frame", "GuildRosterExportFrame", UIParent, "BasicFrameTemplateWithInset")
    frame:SetSize(600, 500)
    frame:SetPoint("CENTER")
    frame:SetMovable(true)
    frame:EnableMouse(true)
    frame:RegisterForDrag("LeftButton")
    frame:SetScript("OnDragStart", frame.StartMoving)
    frame:SetScript("OnDragStop", frame.StopMovingOrSizing)
    frame:SetFrameStrata("DIALOG")
    frame:Hide()

    frame.title = frame:CreateFontString(nil, "OVERLAY", "GameFontNormal")
    frame.title:SetPoint("TOP", 0, -5)
    frame.title:SetText(L.TITLE)

    -- Options
    local optionsFrame = CreateFrame("Frame", nil, frame)
    optionsFrame:SetPoint("TOPLEFT", 15, -35)
    optionsFrame:SetPoint("TOPRIGHT", -15, -35)
    optionsFrame:SetHeight(60)

    ns.includeAltsCheckbox = CreateFrame("CheckButton", "GuildRosterExportIncludeAlts", optionsFrame, "InterfaceOptionsCheckButtonTemplate")
    ns.includeAltsCheckbox:SetPoint("TOPLEFT", 0, 0)
    ns.includeAltsCheckbox.Text:SetText(L.INCLUDE_ALTS)
    ns.includeAltsCheckbox:SetChecked(true)
    ns.includeAltsCheckbox.tooltipText = "Include alts parsed from officer note"

    ns.mainOnlyCheckbox = CreateFrame("CheckButton", "GuildRosterExportMainOnly", optionsFrame, "InterfaceOptionsCheckButtonTemplate")
    ns.mainOnlyCheckbox:SetPoint("TOPLEFT", 0, -30)
    ns.mainOnlyCheckbox.Text:SetText(L.MAIN_ONLY)
    ns.mainOnlyCheckbox:SetChecked(false)
    ns.mainOnlyCheckbox.tooltipText = "Export only main characters"
    ns.mainOnlyCheckbox:SetScript("OnClick", function(self)
        if self:GetChecked() then
            ns.includeAltsCheckbox:SetChecked(false)
        end
    end)
    ns.includeAltsCheckbox:SetScript("OnClick", function(self)
        if self:GetChecked() then
            ns.mainOnlyCheckbox:SetChecked(false)
        end
    end)

    ns.autoRefreshCheckbox = CreateFrame("CheckButton", "GuildRosterExportAutoRefresh", optionsFrame, "InterfaceOptionsCheckButtonTemplate")
    ns.autoRefreshCheckbox:SetPoint("LEFT", ns.mainOnlyCheckbox, "RIGHT", 40, 0)
    ns.autoRefreshCheckbox.Text:SetText(L.AUTO_REFRESH)
    ns.autoRefreshCheckbox:SetChecked(false)
    ns.autoRefreshCheckbox.tooltipText = "Auto-refresh when guild roster updates"

    -- Scroll frame for JSON
    local scrollFrame = CreateFrame("ScrollFrame", "GuildRosterExportScrollFrame", frame, "UIPanelScrollFrameTemplate")
    scrollFrame:SetPoint("TOPLEFT", 15, -100)
    scrollFrame:SetPoint("BOTTOMRIGHT", -35, 50)

    ns.editBox = CreateFrame("EditBox", "GuildRosterExportEditBox", scrollFrame)
    ns.editBox:SetMultiLine(true)
    ns.editBox:SetFontObject(ChatFontNormal)
    ns.editBox:SetWidth(550)
    ns.editBox:SetAutoFocus(false)
    ns.editBox:SetScript("OnEscapePressed", function(self) self:ClearFocus() end)
    ns.editBox:SetScript("OnTextChanged", function(self, userInput)
        if userInput then
            ScrollingEdit_OnTextChanged(self, scrollFrame)
        end
    end)
    ns.editBox:SetScript("OnCursorChanged", function(self, x, y, w, h)
        self:SetCursorPosition(self:GetCursorPosition())
    end)
    scrollFrame:SetScrollChild(ns.editBox)

    -- Buttons
    local btnRefresh = CreateFrame("Button", nil, frame, "UIPanelButtonTemplate")
    btnRefresh:SetSize(100, 25)
    btnRefresh:SetPoint("BOTTOMLEFT", 15, 15)
    btnRefresh:SetText(L.REFRESH)
    btnRefresh:SetScript("OnClick", function()
        ns.refreshRoster()
    end)

    local btnCopy = CreateFrame("Button", nil, frame, "UIPanelButtonTemplate")
    btnCopy:SetSize(130, 25)
    btnCopy:SetPoint("LEFT", btnRefresh, "RIGHT", 10, 0)
    btnCopy:SetText(L.COPY_BUTTON)
    btnCopy:SetScript("OnClick", function()
        ns.editBox:HighlightText()
        ns.editBox:SetFocus()
        -- Note: In WoW, we can't actually copy to system clipboard
        -- User must Ctrl+C manually
        print("|cFFFFD700GuildRosterExport:|r JSON highlighted. Press Ctrl+C to copy.")
    end)

    local btnClose = CreateFrame("Button", nil, frame, "UIPanelButtonTemplate")
    btnClose:SetSize(80, 25)
    btnClose:SetPoint("BOTTOMRIGHT", -15, 15)
    btnClose:SetText(L.CLOSE_BUTTON)
    btnClose:SetScript("OnClick", function()
        frame:Hide()
    end)

    ns.statusText = frame:CreateFontString(nil, "OVERLAY", "GameFontNormalSmall")
    ns.statusText:SetPoint("BOTTOM", 0, 30)
    ns.statusText:SetText(L.STATUS_READY)
    ns.statusText:SetTextColor(1, 1, 0.5)

    ns.frame = frame
    return frame
end

-- Refresh roster data
function ns.refreshRoster()
    if not ns.frame then createUI() end

    ns.statusText:SetText(L.STATUS_READY)
    ns.statusText:SetTextColor(1, 1, 0.5)

    if not IsInGuild() then
        ns.editBox:SetText("")
        ns.statusText:SetText(L.STATUS_ERROR .. L.ERROR_NO_GUILD)
        ns.statusText:SetTextColor(1, 0.2, 0.2)
        return
    end

    local includeAlts = ns.includeAltsCheckbox:GetChecked() and not ns.mainOnlyCheckbox:GetChecked()
    local roster, err = buildRosterData(includeAlts)

    if err then
        ns.editBox:SetText("")
        ns.statusText:SetText(L.STATUS_ERROR .. err)
        ns.statusText:SetTextColor(1, 0.2, 0.2)
        return
    end

    local json = rosterToJson(roster)
    ns.editBox:SetText(json)
    ns.editBox:HighlightText()
    ns.editBox:SetFocus()

    ns.statusText:SetText(string.format("%d members exported", #roster))
    ns.statusText:SetTextColor(0.5, 1, 0.5)
end

-- Slash command
SLASH_GUILDROSTEREXPORT1 = "/gre"
SLASH_GUILDROSTEREXPORT2 = "/guildrosterexport"
SLASH_GUILDROSTEREXPORT3 = "/grx"

SlashCmdList["GUILDROSTEREXPORT"] = function(msg)
    msg = msg:lower()
    if msg == "show" or msg == "" then
        if not ns.frame then createUI() end
        ns.frame:Show()
        ns.refreshRoster()
    elseif msg == "hide" then
        if ns.frame then ns.frame:Hide() end
    elseif msg == "export" then
        if not ns.frame then createUI() end
        ns.refreshRoster()
    else
        print("|cFFFFD700GuildRosterExport|r Commands:")
        print("  /gre show - Open export window")
        print("  /gre hide - Close window")
        print("  /gre export - Refresh and export")
    end
end

-- Minimap button
local minimapButton = CreateFrame("Button", "GuildRosterExportMinimapButton", Minimap)
minimapButton:SetSize(32, 32)
minimapButton:SetFrameStrata("MEDIUM")
minimapButton:SetHighlightTexture("Interface\\Minimap\\UI-Minimap-ZoomButton-Highlight")

local icon = minimapButton:CreateTexture(nil, "BACKGROUND")
icon:SetSize(20, 20)
icon:SetPoint("CENTER", 0, 1)
icon:SetTexture("Interface\\Icons\\INV_Misc_Note_01")

local border = minimapButton:CreateTexture(nil, "OVERLAY")
border:SetSize(54, 54)
border:SetPoint("TOPLEFT")
border:SetTexture("Interface\\Minimap\\MiniMap-TrackingBorder")

minimapButton:SetScript("OnClick", function(self, button)
    if button == "LeftButton" then
        if not ns.frame then createUI() end
        if ns.frame:IsShown() then
            ns.frame:Hide()
        else
            ns.frame:Show()
            ns.refreshRoster()
        end
    elseif button == "RightButton" then
        -- Right click to refresh without showing
        ns.refreshRoster()
    end
end)

minimapButton:SetScript("OnEnter", function(self)
    GameTooltip:SetOwner(self, "ANCHOR_LEFT")
    GameTooltip:AddLine("Guild Roster Export")
    GameTooltip:AddLine("Left-click: Toggle window", 1, 1, 1)
    GameTooltip:AddLine("Right-click: Refresh roster", 1, 1, 1)
    GameTooltip:Show()
end)

minimapButton:SetScript("OnLeave", function(self)
    GameTooltip:Hide()
end)

-- Position minimap button
local function positionMinimapButton()
    local angle = math.rad(GuildRosterExportDB.minimapAngle or 225)
    local x = math.cos(angle) * 80
    local y = math.sin(angle) * 80
    minimapButton:SetPoint("CENTER", Minimap, "CENTER", x, y)
end

-- Draggable minimap button
minimapButton:SetScript("OnMouseDown", function(self, button)
    if button == "LeftButton" and IsAltKeyDown() then
        self.isDragging = true
        self:SetScript("OnUpdate", function(self)
            local mx, my = Minimap:GetCenter()
            local px, py = GetCursorPosition()
            local scale = Minimap:GetEffectiveScale()
            px, py = px / scale, py / scale
            local angle = math.atan2(py - my, px - mx)
            GuildRosterExportDB.minimapAngle = math.deg(angle)
            positionMinimapButton()
        end)
    end
end)

minimapButton:SetScript("OnMouseUp", function(self)
    if self.isDragging then
        self.isDragging = false
        self:SetScript("OnUpdate", nil)
    end
end)

positionMinimapButton()

-- Event handling
local eventFrame = CreateFrame("Frame")
eventFrame:RegisterEvent("ADDON_LOADED")
eventFrame:RegisterEvent("GUILD_ROSTER_UPDATE")
eventFrame:RegisterEvent("PLAYER_GUILD_UPDATE")
eventFrame:RegisterEvent("PLAYER_ENTERING_WORLD")

eventFrame:SetScript("OnEvent", function(self, event, arg1)
    if event == "ADDON_LOADED" and arg1 == ADDON_NAME then
        -- Initialize saved variables
        GuildRosterExportDB = GuildRosterExportDB or {}
        GuildRosterExportDB.minimapAngle = GuildRosterExportDB.minimapAngle or 225

        -- Re-register slash commands (sometimes needed after reload)
        if not SlashCmdList["GUILDROSTEREXPORT"] then
            SLASH_GUILDROSTEREXPORT1 = "/gre"
            SLASH_GUILDROSTEREXPORT2 = "/guildrosterexport"
            SLASH_GUILDROSTEREXPORT3 = "/grx"
            SlashCmdList["GUILDROSTEREXPORT"] = function(msg)
                msg = msg:lower()
                if msg == "show" or msg == "" then
                    if not ns.frame then createUI() end
                    ns.frame:Show()
                    ns.refreshRoster()
                elseif msg == "hide" then
                    if ns.frame then ns.frame:Hide() end
                elseif msg == "export" then
                    if not ns.frame then createUI() end
                    ns.refreshRoster()
                else
                    print("|cFFFFD700GuildRosterExport|r Commands:")
                    print("  /gre show - Open export window")
                    print("  /gre hide - Close window")
                    print("  /gre export - Refresh and export")
                end
            end
        end

        print("|cFFFFD700GuildRosterExport|r loaded. Type /gre to open.")

    elseif event == "GUILD_ROSTER_UPDATE" then
        if ns.autoRefreshCheckbox and ns.autoRefreshCheckbox:GetChecked() and ns.frame and ns.frame:IsShown() then
            ns.refreshRoster()
        end

    elseif event == "PLAYER_GUILD_UPDATE" then
        if ns.frame and ns.frame:IsShown() then
            ns.refreshRoster()
        end

    elseif event == "PLAYER_ENTERING_WORLD" then
        if IsInGuild() then
            GuildRoster() -- Request guild roster update
        end
    end
end)

-- Initialize
ns.L = L