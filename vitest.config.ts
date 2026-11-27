import { fileURLToPath } from 'node:url'
import vue from '@vitejs/plugin-vue'
import { configDefaults, defineConfig } from 'vitest/config'

const app = fileURLToPath(new URL('./app', import.meta.url))
const root = fileURLToPath(new URL('.', import.meta.url))

export default defineConfig({
  plugins: [vue()],
  resolve: {
    alias: {
      '~': app,
      '@': app,
      '~~': root,
      '@@': root,
    },
  },
  test: {
    environment: 'happy-dom',
    globals: true,
    include: ['**/*.test.ts'],
    exclude: [...configDefaults.exclude, '**/.nuxt/**', '**/.output/**'],
  },
})
