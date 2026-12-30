import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// The whole clips/ tree is the web root, so the media (mp4 / jpg) and the engine
// pages live next to the app and are reachable from the root.
export default defineConfig({
  base: './',
  plugins: [react()],
  build: {
    outDir: 'dist',
    assetsDir: 'assets',
    emptyOutDir: true,
  },
  server: {
    port: 5178,
    host: '0.0.0.0',
    proxy: {
      // proxy the clip media and the engine pages to the static server that
      // serves the clips/ tree (npm run static)
      '^/(words|strike|perfect|choice|round|graph|hero|prompt|stretch|fly|notes|counters|progress|chain|rewind|picture|logo|transition|master)(/|$)': {
        target: 'http://127.0.0.1:5179',
        changeOrigin: true
      }
    },
  },
})
