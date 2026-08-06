import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

const stripCrossorigin = {
  name: 'nexdev-strip-crossorigin',
  transformIndexHtml: (html) => html.replace(/ crossorigin/g, ''),
}

export default defineConfig({
  plugins: [react(), stripCrossorigin],
  base: './',
  build: {
    target: 'chrome103',
    cssTarget: 'chrome103',
    outDir: 'build',
    emptyOutDir: true,
    assetsDir: 'assets',
    chunkSizeWarningLimit: 2000,
  },
})
