if (GetLocale() == "ruRU") then 

BOLT_LOADED = " загружен"; 
BOLT_NO_PALADIN = "BOLT - Вы не Паладин... BOLT бесполезен для Вас!" 
BOLT_NO_60 = "BOLT - Вы должны быть по крайней мере 60 уровня... BOLT бесполезен для Вас!" 
BOLT_UNLOADED = " выгружен .. пока пока!"

-- PANEL NAME 
BOLT_NAME_PANEL_2 = "Основные Опции" 
BOLT_NAME_PANEL_3 = "Частица Света" 
BOLT_NAME_PANEL_4 = "Священный щит" 
BOLT_NAME_PANEL_5 = "Безупречное правосудие"

-- PANEL #1 

-- PANEL #2 
BOLT_SOUND_TYPE = "Тип звукового оповещения" 
BOLT_FRAME_LEVEL = "Уровень слоя фрейма" 
BOLT_ALPHA_LEVEL = "Уровень прозрачности по умолчанию" 
BOLT_HIDE_BUTTONS = "Убрать кнопки когда не в бою" 
BOLT_SHOW_NAME = "Всегда показывать имя на кнопке" 
BOLT_BUTTONS_CORNERS = "Убрать закругление кнопок (увел. масштаба)"

-- PANEL #3 
BOLT_BL_SOUND_ALERT = "Звуковое оповещение Частицы Света" 
BOLT_BL_FLASH_ALERT = "Световое оповещение Частицы Света" 
BOLT_BL_HOLY_SPEC = "Отображать Частицу Света при талантах Свет" 
BOLT_BL_PROTECT_SPEC = "Отображать Частицу Света при талантах Защита"
BOLT_BL_RETRIBUT_SPEC = "Отображать Частицу Света при талантах Воздаяние"
BOLT_BL_BUTTON = "Масштаб кнопки Частица Света"

-- PANEL #4 
BOLT_SS_SOUND_ALERT = "Звуковое оповещение Священного щита" 
BOLT_SS_FLASH_ALERT = "Световое оповещение Священного щита" 
BOLT_SS_HOLY_SPEC = "Отображать Священный щит при талантах Свет" 
BOLT_SS_PROTECT_SPEC = "Отображать Священный щит при талантах Защита" 
BOLT_SS_RETRIBUT_SPEC = "Отображать Священный щит при талантах Воздаяние" 
BOLT_SS_BUTTON = "Масштаб кнопки Священный щит"

-- PANEL #5 
BOLT_JP_SOUND_ALERT = "Звуковое оповещение Безупречного правосудия" 
BOLT_JP_FLASH_ALERT = "Световое оповещение Безупречного правосудия" 
BOLT_JP_HOLY_SPEC = "Отображать Безупречное правосудие при талантах Свет" 
BOLT_JP_PROTECT_SPEC = "Отображать Безупречное правосудие при талантах Защита" 
BOLT_JP_RETRIBUT_SPEC = "Отображать Безупречное правосудие при талантах Воздаяние" 
BOLT_JP_BUTTON = "Масштаб кнопки Безупречное правосудие" 

-- onLoad initialization for the Frame strata DropDown menu 
-- option #1 
BOLT_FRAME_STRATA_BG = "Фон" 

-- option #2 
BOLT_FRAME_STRATA_LOW = "Низкий" 

-- option #3 
BOLT_FRAME_STRATA_MEDIUM = "Средний"

-- option #4 
BOLT_FRAME_STRATA_HIGH = "Высокий"

-- onLoad initialization for the Sound option DropDown menu 
-- option #1 
BOLT_SOUND_OPTIONS_LOUD = "Громко"

-- option #2 
BOLT_SOUND_OPTIONS_SOFT = "Тихо" 

-- file BOLTUI.lua 

-- SHIFT + DoubleClick => lock/unlock frame position 
BOLT_FRAME = "BOLT - Фрейм " 
BOLT_FRAME_LOCKED = " заблокирован" 
BOLT_FRAME_UNLOCKED = " разблокирован"

-- CTRL + DoubleClick => set new macro target (only for BOL & SS) 
BOLT_NEW = "BOLT - Новый " 
BOLT_NEW_TARGET = " цель установлена для " 

else 

-- file BOLT.lua 

BOLT_LOADED = " loaded" 
BOLT_NO_PALADIN = "BOLT - You're not a Paladin... BOLT is useless for you!" 
BOLT_NO_60 = "BOLT - You should be atleast lvl 60... BOLT is useless for you!" 
BOLT_UNLOADED = " unloaded.. bye bye!" 

-- PANEL NAME 
BOLT_NAME_PANEL_2 = "Global Options" 
BOLT_NAME_PANEL_3 = "Beacon of Light" 
BOLT_NAME_PANEL_4 = "Sacred Shield" 
BOLT_NAME_PANEL_5 = "Judgements of the Pure" 

-- PANEL #1 

-- PANEL #2 
BOLT_SOUND_TYPE = "Sound alert type" 
BOLT_FRAME_LEVEL = "Frame strata level" 
BOLT_ALPHA_LEVEL = "Default alpha dim level" 
BOLT_HIDE_BUTTONS = "Hide buttons when out of combat" 
BOLT_SHOW_NAME = "Always show name plates" 
BOLT_BUTTONS_CORNERS = "Remove buttons round corners (zoom in)" 

-- PANEL #3 
BOLT_BL_SOUND_ALERT = "Beacon of Light sound alert" 
BOLT_BL_FLASH_ALERT = "Beacon of Light flash alert" 
BOLT_BL_HOLY_SPEC = "Beacon of Light visibility in Holy spec" 
BOLT_BL_PROTECT_SPEC = "Beacon of Light visibility in Protection spec" 
BOLT_BL_RETRIBUT_SPEC = "Beacon of Light visibility in Retribution spec" 
BOLT_BL_BUTTON = "Beacon of Light button scale" 

-- PANEL #4 
BOLT_SS_SOUND_ALERT = "Sacred Shield sound alert" 
BOLT_SS_FLASH_ALERT = "Sacred Shield flash alert" 
BOLT_SS_HOLY_SPEC = "Sacred Shield visibility in Holy spec" 
BOLT_SS_PROTECT_SPEC = "Sacred Shield visibility in Protection spec" 
BOLT_SS_RETRIBUT_SPEC = "Sacred Shield visibility in Retribution spec" 
BOLT_SS_BUTTON = "Sacred Shield button scale" 

-- PANEL #5 
BOLT_JP_SOUND_ALERT = "Judgements of the Pure sound alert" 
BOLT_JP_FLASH_ALERT = "Judgements of the Pure flash alert" 
BOLT_JP_HOLY_SPEC = "Judgements of the Pure visibility in Holy spec" 
BOLT_JP_PROTECT_SPEC = "Judgements of the Pure visibility in Protection spec" 
BOLT_JP_RETRIBUT_SPEC = "Judgements of the Pure visibility in Retribution spec" 
BOLT_JP_BUTTON = "Judgements of the Pure button scale" 

-- onLoad initialization for the Frame strata DropDown menu 
-- option #1 
BOLT_FRAME_STRATA_BG = "Background" 

-- option #2 
BOLT_FRAME_STRATA_LOW = "Low" 

-- option #3 
BOLT_FRAME_STRATA_MEDIUM = "Medium" 

-- option #4 
BOLT_FRAME_STRATA_HIGH = "High" 

-- onLoad initialization for the Sound option DropDown menu 
-- option #1 
BOLT_SOUND_OPTIONS_LOUD = "Loud sound alert" 

-- option #2 
BOLT_SOUND_OPTIONS_SOFT = "Soft sound alert" 

-- file BOLTUI.lua 

-- SHIFT + DoubleClick => lock/unlock frame position 
BOLT_FRAME = "BOLT - Frame " 
BOLT_FRAME_LOCKED = " locked" 
BOLT_FRAME_UNLOCKED = " unlocked" 

-- CTRL + DoubleClick => set new macro target (only for BOL & SS) 
BOLT_NEW = "BOLT - New " 
BOLT_NEW_TARGET = " target set to " 

end