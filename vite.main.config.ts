import { config } from 'dotenv'
import { fileURLToPath } from 'url'
import { defineConfig } from 'vite'

// Load only .env file (not .env.production or other mode-specific files)
config()

// https://vitejs.dev/config
export default defineConfig({
  envFile: false,
  define: {
    'import.meta.env.VITE_APP_URL': JSON.stringify(process.env.VITE_APP_URL),
    'import.meta.env.VITE_APP_PORT': JSON.stringify(process.env.VITE_APP_PORT),
    'import.meta.env.VITE_APP_API_URL': JSON.stringify(process.env.VITE_APP_API_URL)
  },
  resolve: {
    alias: [
      { find: '@', replacement: fileURLToPath(new URL('./src', import.meta.url)) }
    ],
    extensions: ['.js', '.json', '.jsx', '.mjs', '.ts', '.tsx', '.vue']
  },
  build: {
    rollupOptions: {
      external: ['sqlite3', 'sequelize'],
      output: {
        entryFileNames: '[name].cjs',
        format: 'cjs'
      }
    }
  }
})
