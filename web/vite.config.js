import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// NUI is served from the resource http root, so use relative asset paths.
// Output goes to web/build, which the fxmanifest references.
// CEF (FiveM NUI) can fail to load ES modules that carry the `crossorigin`
// attribute, so strip it from the emitted <script>/<link> tags.
const stripCrossorigin = {
  name: 'nex-strip-crossorigin',
  transformIndexHtml: (html) => html.replace(/ crossorigin/g, ''),
}

export default defineConfig({
  plugins: [react(), tailwindcss(), stripCrossorigin],
  base: './',
  build: {
    outDir: 'build',
    emptyOutDir: true,
    assetsDir: 'assets',
    chunkSizeWarningLimit: 2000,
  },
})
