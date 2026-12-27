// Página de conferência do reino lagarto: o jogo de verdade mais a região que ele ainda não usa.
import '../src/main.js';
import { ssathraAmostra } from '../src/lagarto.js';
import { criarPessoa, PADRAO } from '../src/pessoa.js';
import { criarBicho } from '../src/criaturas.js';
import { posar } from '../src/anim.js';
import { CRIAR } from '../src/regioes.js';
import { NPCS } from '../src/gente_dados.js';
window.ELF = { vilaElfica: ssathraAmostra, criarPessoa, PADRAO, criarBicho, posar, NPCS, CRIAR };
