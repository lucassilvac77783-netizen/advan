// Em que pé está a história da ilha: os quatro dias antes do barco e a glória depois. Só contas, sem tela.
export const DIAS = 4;
/** dias desde o pedido dos reis, ou null se não é hora de espera. O dia do pedido é o 0; no 4 o barco sai */
export function diaE(S) { const f = S?.flags; if (!f?.ilha || f.partida || S.visitou.ilha || S.feitas.u_lanca || S.venceu?.colosso || S.visitou.jazida) return null; return Math.max(0, S.dia - f.ilha); }
export const falta = (S) => { const d = diaE(S); return d == null ? 0 : Math.max(0, DIAS - d); };
export const emGloria = (S) => !!S?.flags.gloria;
/** quem parte para salvar todo mundo paga menos. Quem voltou, também */
export const desconto = (S) => (diaE(S) != null ? .85 : emGloria(S) ? .9 : 1);
export const NOMES_DIA = { 1: ['Dia 1: a espada do continente', 'As quatro nações já sabem. Agora chamam você de General'], 2: ['Dia 2: a preocupação', 'A cidade entendeu o que é essa viagem'], 3: ['Dia 3: a última noite', 'Amanhã o barco sai. Passe o dia com quem importa'], 4: ['Dia 4: a partida', 'Os oito esperam no último píer de Porto Bruma'] };
/** a 2.7 trouxe centenas de falas para esses dias: quem estava no meio da espera recomeça os quatro, uma vez só. O que já ganhou fica */
export function recomecaEspera(S) {
  const f = S.flags; if (f.espera27) return false; f.espera27 = 1; if (diaE(S) == null) return false;
  f.ilha = S.dia; for (const k of Object.keys(f)) if (/^(esp|espd|via)_|^(diaE4?|cerco|parSoube|parDia|parNoite)$/.test(k)) delete f[k]; return true;
}
