import React from 'react'
import { createRoot } from 'react-dom/client'
import { MantineProvider } from '@mantine/core'
import App from './App.jsx'
import { theme } from './theme.js'

// Mantine's stylesheet first so index.css can override the pieces that have to
// behave differently inside FiveM's NUI (transparent page, no scroll chrome).
import '@mantine/core/styles.css'
import './index.css'

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    {/* The overlay is always dark — there is no color scheme toggle in game. */}
    <MantineProvider theme={theme} defaultColorScheme="dark" forceColorScheme="dark">
      <App />
    </MantineProvider>
  </React.StrictMode>,
)
