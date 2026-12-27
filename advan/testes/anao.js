// Página de conferência do reino anão: o jogo de verdade mais as amostras que ele ainda não usa.
import '../src/main.js';
import { portaoAnao, karnDhur } from '../src/anao.js';
import { criarPessoa } from '../src/pessoa.js';
import { posar } from '../src/anim.js';
import { NPCS } from '../src/gente_dados.js';
window.ANAO = { karn_fora: portaoAnao, karn: karnDhur, criarPessoa, posar, NPCS };
