import js from '@eslint/js';
import globals from 'globals';

export default [{
  files: ['api/**/*.js', 'lib/**/*.js'],
  languageOptions: { ecmaVersion: 2025, sourceType: 'module', globals: globals.nodeBuiltin },
  rules: { ...js.configs.recommended.rules, "no-unused-vars": ["error", { ignoreRestSiblings: true }] },
}];
