import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  devtools: {
    // Remove this `apply` property to enable devtools for build as well
    apply: 'serve',
  },
  plugins: [react()],
  // Relative asset paths so the build works when served from a sub-folder
  // (e.g. /assets/prototypes/brand-hub-widget/ on the portfolio site).
  base: './',
})
