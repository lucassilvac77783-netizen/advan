// Ninguém repete a mesma frase: primeiro sai o que ainda não foi dito e, quando acaba, o que foi dito há mais tempo.
import { R } from './util.js';

const dita = new Map(); let vez = 0, elfo = false, anao = false;
/** frases ditas na cara de um humano: quem nasceu elfo não as ouve */
const A_HUMANO = /^(Humano na mesa|Humano\?|Um humano\. Aqui|Hm\. Humano)|Você é humano|barulho de humano|Vocês (fazem isso|têm uma palavra|vivem tão|não ensaiam|jogam neve)|preço para humano é/;
export const deQuem = (raca) => { elfo = raca === 'elfo'; anao = raca === 'anao'; };
/** frases para quem não é anão: quem nasceu anão não as ouve */
const DE_FORA = /^Gente de cima|alto demais para lutar|Alcança aquela prateleira|Vocês de cima/;
/** escolhe uma fala da lista sem repetir as que você acabou de ouvir. Vale para o jogo inteiro, não por pessoa */
export function semRepetir(l) {
  if (anao && l?.length) { const q = l.filter((t) => typeof t !== 'string' || !DE_FORA.test(t) && !A_HUMANO.test(t)); if (q.length) l = q; } if (elfo && l?.length) { const q = l.filter((t) => typeof t !== 'string' || !A_HUMANO.test(t)); if (q.length) l = q; } if (!l?.length) return undefined; const novas = l.filter((t) => !dita.has(t)), t = novas.length ? R.de(novas) : R.de([...l].sort((a, b) => dita.get(a) - dita.get(b)).slice(0, Math.ceil(l.length / 3)));
  dita.delete(t); dita.set(t, ++vez); if (dita.size > 900) dita.delete(dita.keys().next().value); return t;
}
