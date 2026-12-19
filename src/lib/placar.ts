import type { Partida, Placar } from '../types';

export const PONTOS_IMPOSTOR = 2;
export const PONTOS_INOCENTE = 1;
const MAX_HISTORICO = 40;

export const PLACAR_VAZIO: Placar = { impostores: 0, inocentes: 0, pontos: {}, historico: [] };

/** Registra o fim da partida no placar. Idempotente (não conta a mesma partida duas vezes). */
export function registrarResultado(placar: Placar, partida: Partida): Placar {
  const r = partida.resultado;
  if (r?.tipo !== 'fim' || placar.historico.some((h) => h.id === partida.id)) return placar;

  const pontos = { ...placar.pontos };
  for (const j of partida.jogadores) {
    pontos[j.nome] ??= 0;
    if (r.vencedor === 'impostores' && j.impostor) pontos[j.nome] += PONTOS_IMPOSTOR;
    if (r.vencedor === 'inocentes' && !j.impostor) pontos[j.nome] += PONTOS_INOCENTE;
  }

  return {
    impostores: placar.impostores + (r.vencedor === 'impostores' ? 1 : 0),
    inocentes: placar.inocentes + (r.vencedor === 'inocentes' ? 1 : 0),
    pontos,
    historico: [
      {
        id: partida.id,
        data: Date.now(),
        palavra: partida.palavra,
        categoria: partida.categoriaNome,
        impostores: partida.jogadores.filter((j) => j.impostor).map((j) => j.nome),
        vencedor: r.vencedor,
        motivo: r.motivo,
      },
      ...placar.historico,
    ].slice(0, MAX_HISTORICO),
  };
}

export function ranking(placar: Placar): [string, number][] {
  return Object.entries(placar.pontos).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
}
