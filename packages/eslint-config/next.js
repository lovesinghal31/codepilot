import js from "@eslint/js"
import pluginNext from "@next/eslint-plugin-next"
import eslintConfigPrettier from "eslint-config-prettier"
import pluginReact from "eslint-plugin-react"
import pluginReactHooks from "eslint-plugin-react-hooks"
import pluginQuery from "@tanstack/eslint-plugin-query"
import globals from "globals"
import tseslint from "typescript-eslint"

import { config as baseConfig } from "./base.js"

/**
 * Production-grade ESLint configuration for Next.js applications.
 *
 * Features:
 * - JavaScript recommended rules
 * - TypeScript strict type-aware rules
 * - React
 * - React Hooks
 * - Next.js Core Web Vitals
 * - TanStack Query (recommended strict)
 * - Prettier compatibility
 *
 * Requires:
 * - parserOptions.projectService = true
 *   (configured in base.js or another shared config)
 *
 * @type {import("eslint").Linter.Config[]}
 */
export const nextJsConfig = [
  /**
   * Shared base configuration.
   */
  ...baseConfig,

  /**
   * JavaScript.
   */
  js.configs.recommended,

  /**
   * TypeScript (type-aware).
   */
  ...tseslint.configs.recommended,
  ...tseslint.configs.stylistic,
  /**
   * React.
   */
  {
    ...pluginReact.configs.flat.recommended,
    languageOptions: {
      ...pluginReact.configs.flat.recommended.languageOptions,
      globals: {
        ...globals.browser,
        ...globals.serviceworker,
      },
    },
    settings: {
      react: {
        version: "detect",
      },
    },
    rules: {
      // Not required with the automatic JSX runtime.
      "react/react-in-jsx-scope": "off",

      // Using TypeScript for prop validation.
      "react/prop-types": "off",
    },
  },

  /**
   * React Hooks.
   */
  {
    plugins: {
      "react-hooks": pluginReactHooks,
    },
    rules: {
      ...pluginReactHooks.configs.recommended.rules,
    },
  },

  /**
   * Next.js.
   */
  {
    plugins: {
      "@next/next": pluginNext,
    },
    rules: {
      ...pluginNext.configs.recommended.rules,
      ...pluginNext.configs["core-web-vitals"].rules,
    },
  },

  /**
   * TanStack Query.
   */
  ...pluginQuery.configs["flat/recommended-strict"],

  /**
   * Prettier.
   * Keep this last.
   */
  eslintConfigPrettier,
]
