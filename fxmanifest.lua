fx_version "cerulean"
game "gta5"

name "nex_watermark"
description "nex_watermark — React + Tailwind watermark with in-game admin config, drag-to-move & server-wide sync"
author "6disr"
version "2.0.0"

client_script "client.lua"
server_script "server.lua"

ui_page 'web/build/index.html'

files {
    'web/build/index.html',
    'web/build/assets/*.js',
    'web/build/assets/*.css',
    'img/logo.png'
}
