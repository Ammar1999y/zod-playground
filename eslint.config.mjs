import { FlatCompat } from '@eslint/eslintrc';
import eslintPluginUnicorn from 'eslint-plugin-unicorn';

const compat = new FlatCompat({
  // import.meta.dirname is available after Node.js v20.11.0
  baseDirectory: import.meta.dirname,
});
const eslintConfig = [
  eslintPluginUnicorn.configs['flat/recommended'],
  ...compat.extends(
    'next/core-web-vitals',

    'next/typescript',
    'plugin:import/typescript',

    'plugin:security/recommended-legacy',
    'plugin:no-unsanitized/recommended-legacy',

    'plugin:import/recommended',
    'prettier'
  ),
  {
    rules: {
      'no-console': 'off',

      'security/detect-object-injection': 'off',

      '@next/next/no-sync-scripts': 'warn',
      '@next/next/no-css-tags': 'warn',
      '@next/next/no-img-element': 'off',

      '@typescript-eslint/no-explicit-any': 'warn',
      '@typescript-eslint/ban-ts-comment': 'off',
      '@typescript-eslint/no-require-imports': 'off',
      '@typescript-eslint/no-explicit-any': 'off',

      'unicorn/prevent-abbreviations': 'off',
      'unicorn/filename-case': 'off',
      'unicorn/catch-error-name': 'off',
      'unicorn/prefer-math-min-max': 'off',
      'unicorn/explicit-length-check': 'off',
      'unicorn/switch-case-braces': 'off',
      'unicorn/no-null': 'off',
      'unicorn/prefer-module': 'off',
      'unicorn/no-useless-undefined': 'off',
      'unicorn/prefer-string-raw': 'off',
      'unicorn/prefer-global-this': 'off',
      'unicorn/no-document-cookie': 'off',
      'unicorn/prefer-query-selector': 'off',
    },
  },
];

export default eslintConfig;
