import { dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { FlatCompat } from "@eslint/eslintrc";

const __dirname = dirname(fileURLToPath(import.meta.url));

const compat = new FlatCompat({ baseDirectory: __dirname });

const eslintConfig = [
  {
    ignores: [
      "node_modules/**",
      ".next/**",
      "out/**",
      "build/**",
      "next-env.d.ts",
      ".agents/**",
      "scratch/**",
      "supabase/.branches/**",
      "supabase/.temp/**",
    ],
  },
  // Migrated from the former .eslintrc.json (next lint -> ESLint CLI).
  // Project naming conventions apply to TypeScript sources only, so tooling
  // files such as this config keep their framework-mandated names.
  ...compat.config({
    extends: ["next/core-web-vitals", "plugin:@typescript-eslint/recommended", "prettier"],
    plugins: ["@typescript-eslint", "check-file"],
    overrides: [
      {
        files: ["**/*.ts", "**/*.tsx"],
        rules: {
          "@typescript-eslint/no-unused-vars": ["error", { argsIgnorePattern: "^_" }],
          "@typescript-eslint/naming-convention": [
            "error",
            {
              selector: "variable",
              format: ["camelCase", "UPPER_CASE", "PascalCase"],
              leadingUnderscore: "allow",
            },
            {
              selector: "function",
              format: ["camelCase", "PascalCase"],
            },
            {
              selector: "typeLike",
              format: ["PascalCase"],
            },
            {
              selector: "interface",
              format: ["PascalCase"],
            },
            {
              selector: "property",
              format: ["camelCase", "snake_case", "PascalCase", "UPPER_CASE"],
              leadingUnderscore: "allow",
            },
          ],
          "check-file/filename-naming-convention": [
            "error",
            {
              "components/**/*.tsx": "PASCAL_CASE",
              "hooks/use*.ts": "CAMEL_CASE",
              "stores/*Store.ts": "CAMEL_CASE",
              "lib/**/*.ts": "CAMEL_CASE",
            },
            {
              ignoreMiddleExtensions: true,
            },
          ],
        },
      },
    ],
  }),
];

export default eslintConfig;
