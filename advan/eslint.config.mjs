// só uma regra: nome que não existe. O jogo não tem tipos, e esse erro só aparece quando alguém clica no botão certo
import globals from 'globals';
export default [{ files: ['src/**/*.js'], languageOptions: { ecmaVersion: 2024, sourceType: 'module', globals: { ...globals.browser, VERSAO: 'readonly' } }, rules: { 'no-undef': 'error' } }];
