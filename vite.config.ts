import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Build is deployed at https://<user>.github.io/ev-cv/ so production needs the
// repo name as base. Dev server keeps base '/' so local links stay simple.
export default defineConfig(({ command }) => ({
  plugins: [react()],
  base: command === 'build' ? '/ev-cv/' : '/',
}))
