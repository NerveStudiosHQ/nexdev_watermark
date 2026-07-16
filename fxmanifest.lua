fx_version "cerulean"
game "gta5"
lua54 "yes"

name "nex_watermark"
author "NEX.dev (disr)"
description "Watermark system with in-game admin config, drag-to-move & server-wide sync"
version "1.0.0"

shared_scripts {
    "@ox_lib/init.lua",
    "config.lua"
}
client_script "client.lua"
server_script "server.lua"

escrow_ignore {
    "config.lua",
    "config.json",
    "README.md"
}

ui_page 'web/build/index.html'

files {
    'web/build/index.html',
    'web/build/assets/*.js',
    'web/build/assets/*.css'
}

dependency 'ox_lib'
