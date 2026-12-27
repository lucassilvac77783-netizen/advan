// Página de conferência da vila élfica: o jogo de verdade mais a região que ele ainda não usa.
import '../src/main.js';
import { vilaElfica } from '../src/elfico.js';
import { criarPessoa, PADRAO } from '../src/pessoa.js';
import { criarBicho } from '../src/criaturas.js';
import { posar } from '../src/anim.js';
import { CRIAR } from '../src/regioes.js';
import { NPCS } from '../src/gente_dados.js';
window.ELF = { vilaElfica, criarPessoa, PADRAO, criarBicho, posar, NPCS, CRIAR };
