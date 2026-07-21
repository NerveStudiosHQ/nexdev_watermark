fx_version "cerulean"
game "gta5"
lua54 "yes"

name "nexdev_watermark"
author "NEX.dev (disr & donk)"
description "Watermark system with in-game admin config, drag-to-move & server-wide sync"
version "1.0.0"

shared_scripts {
    "@ox_lib/init.lua",
    "lua/config.lua",
    "lua/locale.lua"
}
client_script "lua/client.lua"
server_scripts {
    "lua/server.lua",
    "lua/version_check.lua"
}

escrow_ignore {
    "lua/config.lua",
}

ui_page 'web/build/index.html'

files {
    'web/build/index.html',
    'web/build/assets/*.js',
    'web/build/assets/*.css',
    'data/*.json',
    'locales/*.json',
}

dependency 'ox_lib'
