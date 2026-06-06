import { FlatCompat } from "@eslint/eslintrc";
import eslintConfigPrettier from "eslint-config-prettier";

const compat = new FlatCompat({ baseDirectory: import.meta.dirname });

/** @type {import('eslint').Linter.Config[]} */
const eslintConfig = [
  ...compat.extends("next/core-web-vitals", "next/typescript"),
  // Disable formatting rules that conflict with Prettier.
  eslintConfigPrettier,
  {
    ignores: [
      ".next/**",
      "node_modules/**",
      "coverage/**",
      "scripts/**",
      "assets/**",
      "next-env.d.ts",
      "types/storefront.types.d.ts",
      "types/storefront.generated.d.ts",
    ],
  },
];

export default eslintConfig;
