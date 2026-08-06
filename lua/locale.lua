local Locale_Active   = {}
local Locale_Fallback = {}

local function LoadLocale(code)
    if not code or code == "" then return nil end
    local raw = LoadResourceFile(GetCurrentResourceName(), ("locales/%s.json"):format(code))
    if not raw then return nil end
    local ok, decoded = pcall(json.decode, raw)
    if not ok or type(decoded) ~= "table" then return nil end
    return decoded
end

Locale_Fallback = LoadLocale("en") or {}

local requested = (Config and Config.Locale) or "en"
Locale_Active   = LoadLocale(requested)
if not Locale_Active then
    if requested ~= "en" then
        print(("^1[nexdev_watermark]^7 Locale '%s' not found in locales/ — falling back to 'en'."):format(tostring(requested)))
    end
    Locale_Active = Locale_Fallback
end

local function Lookup(tbl, key)
    local node = tbl
    for part in string.gmatch(key, "[^.]+") do
        if type(node) ~= "table" then return nil end
        node = node[part]
    end
    return node
end

function L(key, ...)
    local val = Lookup(Locale_Active, key)
    if val == nil then val = Lookup(Locale_Fallback, key) end
    if val == nil then return key end
    if type(val) == "string" and select("#", ...) > 0 then
        local ok, formatted = pcall(string.format, val, ...)
        if ok then return formatted end
    end
    return val
end
