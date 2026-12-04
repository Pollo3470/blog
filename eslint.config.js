import { defineConfig } from 'eslint/config';
import js from '@eslint/js';
import tseslint from 'typescript-eslint';
import astro from 'eslint-plugin-astro';
import css from '@eslint/css';
import { tailwind4 } from 'tailwind-csstree';
import globals from 'globals';

const DIRECTIVE = /^\s*(?:eslint-|@ts-|\/ <reference )/;

const noComments = {
  meta: { type: 'suggestion', messages: { comment: '代码里不写注释；约束与坑写进 AGENTS.md，变更原因写进 commit message。' } },
  create(context) {
    const { sourceCode } = context;
    const report = () => {
      const comments = sourceCode.getAllComments?.() ?? sourceCode.comments ?? [];
      for (const c of comments) if (!DIRECTIVE.test(c.value)) context.report({ loc: c.loc, messageId: 'comment' });
    };
    return {
      'Program:exit': report,
      'StyleSheet:exit': report,
      AstroHTMLComment: (node) => context.report({ node, messageId: 'comment' }),
    };
  },
};

export default defineConfig([
  { ignores: ['dist/', '.astro/', '.cloudflare/', 'node_modules/'] },
  {
    files: ['**/*.{js,mjs,ts,astro}'],
    extends: [js.configs.recommended, tseslint.configs.recommended, astro.configs.recommended, astro.configs['jsx-a11y-recommended']],
    languageOptions: { globals: { ...globals.browser, ...globals.node } },
  },
  {
    files: ['src/**/*.css'],
    language: 'css/css',
    languageOptions: { customSyntax: tailwind4, tolerant: true },
    extends: [css.configs.recommended],
    rules: { 'css/use-baseline': 'off', 'css/no-invalid-properties': 'off', 'css/no-important': 'off' },
  },
  {
    files: ['**/*.{js,mjs,ts,astro,css}'],
    plugins: { local: { rules: { 'no-comments': noComments } } },
    rules: { 'local/no-comments': 'error' },
  },
]);
