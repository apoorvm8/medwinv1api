import pluginQuery from '@tanstack/eslint-plugin-query'
import pluginVitest from '@vitest/eslint-plugin'
import { defineConfigWithVueTs, vueTsConfigs } from '@vue/eslint-config-typescript'
import skipFormatting from 'eslint-config-prettier/flat'
import { globalIgnores } from 'eslint/config'
import pluginVue from 'eslint-plugin-vue'

export default defineConfigWithVueTs(
  {
    name: 'customer/files-to-lint',
    files: ['**/*.{ts,vue}'],
  },

  globalIgnores(['bootstrap/cache/**', 'node_modules/**', 'public/**', 'storage/**', 'vendor/**']),

  ...pluginVue.configs['flat/recommended'],
  vueTsConfigs.recommendedTypeChecked,
  ...pluginQuery.configs['flat/recommended'],

  {
    name: 'customer/rules',
    rules: {
      // Optional props typed with TypeScript are already `undefined` when not passed.
      'vue/require-default-prop': 'off',
    },
  },

  {
    // shadcn-vue's own components keep its single-word names (Button, Sidebar); they are always
    // imported and written in PascalCase, so they can't clash with HTML elements.
    name: 'customer/shadcn-components',
    files: ['resources/js/customer/components/ui/**'],
    rules: {
      'vue/multi-word-component-names': 'off',
    },
  },

  {
    ...pluginVitest.configs.recommended,
    files: ['resources/js/customer/**/__tests__/*', 'resources/js/customer/test/**'],
  },

  skipFormatting,

  {
    // After skipFormatting, which switches `curly` off; with 'all' it can't clash with Prettier.
    name: 'customer/braces',
    rules: {
      // Every if/else and loop body goes in braces, even one statement (workspace CLAUDE.md).
      curly: ['error', 'all'],
    },
  },
)
