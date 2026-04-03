import Tailwindcss from '@tailwindcss/vite'
import Vue from '@vitejs/plugin-vue'

import { config } from 'dotenv'
import { fileURLToPath } from 'url'
import { defineConfig } from 'vite'
import ESLint from 'vite-plugin-eslint2'

// Load only .env file (not .env.production or other mode-specific files)
config()

// https://vitejs.dev/config
const port = process.env?.VITE_APP_PORT || 8080
const plugins = [Vue(), ESLint(), Tailwindcss()]

export default defineConfig({
  envFile: false,
  plugins,
  resolve: {
    alias: [
      { find: '@', replacement: fileURLToPath(new URL('./src', import.meta.url)) }
    ],
    extensions: ['.js', '.json', '.jsx', '.mjs', '.ts', '.tsx', '.vue']
  },

  define: {
    'process.env': {},
    'import.meta.env.VITE_APP_URL': JSON.stringify(process.env.VITE_APP_URL),
    'import.meta.env.VITE_APP_PORT': JSON.stringify(process.env.VITE_APP_PORT),
    'import.meta.env.VITE_APP_API_URL': JSON.stringify(process.env.VITE_APP_API_URL)
  },

  server: {
    host: '0.0.0.0',
    port: port as number,
    strictPort: false,
    watch: {
      usePolling: true
    }
  }
})
