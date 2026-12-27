// Junta o jogo num arquivo só (www/jogo.js) e copia as fontes.
import { build } from 'esbuild';
import { mkdirSync, copyFileSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
const P = join(dirname(fileURLToPath(import.meta.url)), '..');
const v = JSON.parse(readFileSync(join(P, 'android/versao.json'), 'utf8'));
const entrada = process.argv[2] || 'src/main.js', saida = process.argv[3] || 'www/jogo.js';
await build({ entryPoints: [join(P, entrada)], bundle: true, minify: !process.argv.includes('--solto'), format: 'iife', target: ['chrome87'], outfile: join(P, saida), define: { VERSAO: JSON.stringify(v.versionName) }, legalComments: 'none', logLevel: 'warning' });
mkdirSync(join(P, 'www/fontes'), { recursive: true });
for (const [o, d] of [['abril-fatface/files/abril-fatface-latin-400-normal.woff2', 'abril.woff2'], ['alegreya-sans/files/alegreya-sans-latin-500-normal.woff2', 'sans500.woff2'], ['alegreya-sans/files/alegreya-sans-latin-800-normal.woff2', 'sans800.woff2']]) copyFileSync(join(P, 'node_modules/@fontsource', o), join(P, 'www/fontes', d));
