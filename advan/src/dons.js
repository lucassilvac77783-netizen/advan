// Lembranças: o que as histórias de cada pessoa deixam para sempre. "f" soma nos números do personagem.
export const DONS = {
  luneta: { nome: 'Luneta da Lírien', txt: 'O mapa mostra tudo que está pronto para colher. +5% de velocidade.', f: { vel: .05 } },
  tempera: { nome: 'Têmpera do velho Harlan', txt: '+8% de dano com qualquer arma e habilidade.', f: { dano: .08 } },
  volta: { nome: 'Quem volta', txt: 'Uma vez por dia, quando a vida acaba, você se levanta com 40% dela.' },
  costura: { nome: 'A quatro mãos', txt: 'Dorothy e Genevieve cobram metade pelas roupas. E o manto é só seu.' },
  caldo: { nome: 'Caldo da lua', txt: '+8% de vida.', f: { vida: .08 } },
  abraco: { nome: 'Abraço de Quebra-Bigorna', txt: 'Você recebe 6% menos dano.', f: { def: .06 } },
  cancao: { nome: 'A música que faltava', txt: 'A mana volta 25% mais rápido.', f: { regen: .25 } },
  faro: { nome: 'Faro da Zarra', txt: '+6% de chance de crítico. E o chapéu de pluma é só seu.', f: { crit: .06 } },
  maos: { nome: 'Mãos do Dr. Edmund', txt: 'Poções e comida curam 30% mais.' },
};
export const temDom = (S, k) => !!S.dons?.[k];
