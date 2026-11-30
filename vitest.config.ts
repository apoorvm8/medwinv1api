import { fileURLToPath, URL } from 'node:url'

import { defineConfig, mergeConfig } from 'vitest/config'

import viteConfig from './vite.config.ts'

export default mergeConfig(
  viteConfig,
  defineConfig({
    test: {
      environment: 'jsdom',
      include: ['resources/js/customer/**/__tests__/*.spec.ts'],
      setupFiles: ['resources/js/customer/test/setup.ts'],
      restoreMocks: true,
      unstubGlobals: true,
      root: fileURLToPath(new URL('./', import.meta.url)),
    },
  }),
)
