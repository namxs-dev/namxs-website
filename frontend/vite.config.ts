import { defineConfig } from 'vite'
import type { Plugin } from 'vite'
import react, { reactCompilerPreset } from '@vitejs/plugin-react'
import babel from '@rolldown/plugin-babel'

import tailwindcss from '@tailwindcss/vite'

// Vercel provides the project's production domain while building, and switches to a custom
// domain once there is one
const SITE_URL = `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL ?? 'namxs.com'}`

const siteUrl: Plugin = {
  name: 'site-url',
  transformIndexHtml: (html) => html.replaceAll('__SITE_URL__', SITE_URL),
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    tailwindcss(),
    react(),
    babel({ presets: [reactCompilerPreset()] }),
    siteUrl,
  ],
  // The chess engine runs in a module worker; the default would bundle it as a classic script
  worker: {
    format: 'es',
  },
})
