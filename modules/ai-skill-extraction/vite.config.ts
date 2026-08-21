import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { skillApiPlugin } from './server/skillApiPlugin'
import { careerGapApiPlugin } from './server/careerGapApiPlugin'

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  Object.assign(process.env, loadEnv(mode, process.cwd(), ''))

  return {
    plugins: [
      react(),
      tailwindcss(),
      skillApiPlugin(),
      careerGapApiPlugin(),
    ],
  }
})
