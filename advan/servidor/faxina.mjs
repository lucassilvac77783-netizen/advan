// Uma vez por dia apaga as salas vencidas. 8:20 UTC, 5:20 em Brasília.
import { limpa } from './sala.mjs';
import { abreBanco } from './banco.mjs';
export default async () => { console.log('apagados', await limpa(abreBanco())); };
export const config = { schedule: '20 8 * * *' };
