const { defineConfig } = require("eslint/config");
const expoConfig = require("eslint-config-expo/flat");
const prettierConfig = require("eslint-config-prettier");

module.exports = defineConfig([
  expoConfig,
  prettierConfig,
  {
    ignores: ["dist/*", "android/*", "ios/*", "src/db/migrations/*", ".expo/*"],
  },
  {
    rules: {
      curly: ["error", "all"],
      "func-style": ["error", "declaration", { allowArrowFunctions: false }],
      "id-length": ["error", { min: 2, exceptions: ["e"], properties: "never" }],
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              group: ["@/db", "@/db/*"],
              message: "Access entries through src/features/entries, never src/db directly.",
            },
            {
              group: ["@10play/tentap-editor", "@10play/tentap-editor/*", "react-native-webview"],
              message: "Only src/features/editor may import the editor library or the WebView.",
            },
          ],
        },
      ],
    },
  },
  {
    files: ["src/features/entries/**", "src/features/share/share-repository.ts", "src/db/**"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              group: ["@10play/tentap-editor", "@10play/tentap-editor/*", "react-native-webview"],
              message: "Only src/features/editor may import the editor library or the WebView.",
            },
          ],
        },
      ],
    },
  },
  {
    files: ["src/features/editor/**"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              group: ["@/db", "@/db/*"],
              message: "Access entries through src/features/entries, never src/db directly.",
            },
          ],
        },
      ],
    },
  },
  {
    files: ["src/theme/unistyles.ts", "src/i18n/i18next.d.ts"],
    rules: {
      "@typescript-eslint/no-empty-object-type": "off",
    },
  },
]);
