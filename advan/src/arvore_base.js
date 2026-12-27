// O que as missões precisam saber da árvore. Sem importar nada: dados.js chega até aqui pelas missões.
export const NIVEL_VAR = 25, GASTO_VAR = 15;
export const gastos = (S) => Object.values(S.hab?.n || {}).reduce((a, b) => a + b, 0);
/** pode ir atrás do mestre de uma variação deste elemento? */
export const prontoVar = (S, el) => S.elem === el && !!S.hab && S.nivel >= NIVEL_VAR && gastos(S) >= GASTO_VAR;
