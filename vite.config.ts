import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  const siteUrl = (env.SITE_URL || 'https://danzhivilov.vercel.app').replace(/\/$/, '')
  return {
    plugins: [
      react(),
      {
        name: 'site-url',
        transformIndexHtml: (html) => html.replaceAll('%SITE_URL%', siteUrl),
      },
    ],
    assetsInclude: ['**/*.glsl'],
    build: { target: 'es2022', sourcemap: false, chunkSizeWarningLimit: 1000 },
  }
})
