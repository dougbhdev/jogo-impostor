import type { Categoria, Config, Jogador, Motivo, Partida, Time } from '../types';
import { CATEGORIAS, TODAS_CATEGORIAS } from './palavras';
import { pick, shuffle, uid } from './random';

export const MIN_JOGADORES = 3;
export const MAX_JOGADORES = 12;

/** Até 5 jogadores: 1 impostor. A partir de 6: até 2. */
export const maxImpostores = (n: number) => (n >= 6 ? 2 : 1);

export const CONFIG_PADRAO: Config = {
  jogadores: ['', '', '', ''],
  numImpostores: 1,
  categorias: TODAS_CATEGORIAS,
  dicaCategoria: true,
  cronometro: 180,
  rodadasDicas: 1,
  modo: 'unica',
};

export const NOME_GENERICO = /^Jogador \d+$/;
export const nomeGenerico = (i: number) => `Jogador ${i + 1}`;

// ---------------------------------------------------------------- sorteio

export const chavePalavra = (categoriaId: string, palavra: string) => `${categoriaId}:${palavra}`;

export interface Sorteio {
  categoria: Categoria;
  palavra: string;
  /** Lista de palavras usadas já atualizada com a sorteada. */
  usadas: string[];
  /** true se todas as palavras das categorias já tinham saído e o baralho foi reiniciado. */
  reciclou: boolean;
}

/**
 * Sorteia uma palavra que ainda não saiu na sessão. Primeiro escolhe a categoria
 * (uniforme entre as que ainda têm palavras livres), depois a palavra.
 */
export function sortearPalavra(categoriaIds: string[], usadas: string[]): Sorteio {
  const escolhidas = CATEGORIAS.filter((c) => categoriaIds.includes(c.id));
  const base = escolhidas.length ? escolhidas : CATEGORIAS;
  const todas = base.flatMap((categoria) =>
    categoria.palavras.map((palavra) => ({ categoria, palavra, chave: chavePalavra(categoria.id, palavra) })),
  );

  const jaSairam = new Set(usadas);
  let livres = todas.filter((x) => !jaSairam.has(x.chave));
  let restantes = usadas;
  let reciclou = false;

  if (livres.length === 0) {
    const chavesBase = new Set(todas.map((t) => t.chave));
    restantes = usadas.filter((k) => !chavesBase.has(k));
    livres = todas;
    reciclou = true;
  }

  const categoria = pick([...new Set(livres.map((l) => l.categoria))]);
  const escolha = pick(livres.filter((l) => l.categoria === categoria));
  return { categoria, palavra: escolha.palavra, usadas: [...restantes, escolha.chave], reciclou };
}

export function criarPartida(config: Config, sorteio: Sorteio): Partida {
  const n = config.jogadores.length;
  const qtdImpostores = Math.min(Math.max(1, config.numImpostores), maxImpostores(n));
  const impostores = new Set(shuffle([...Array(n).keys()]).slice(0, qtdImpostores));
  const jogadores: Jogador[] = config.jogadores.map((nome, id) => ({
    id,
    nome,
    impostor: impostores.has(id),
    eliminado: false,
  }));

  return {
    id: uid(),
    palavra: sorteio.palavra,
    categoriaId: sorteio.categoria.id,
    categoriaNome: sorteio.categoria.nome,
    jogadores,
    config: { ...config, numImpostores: qtdImpostores },
    fase: 'revelacao',
    revelacaoIndex: 0,
    inicianteId: pick(jogadores).id,
    rodada: 1,
    resultado: null,
  };
}

// ---------------------------------------------------------------- rodada

export const vivos = (p: Partida) => p.jogadores.filter((j) => !j.eliminado);

/** Jogadores vivos em sentido horário (ordem de cadastro), começando pelo sorteado. */
export function ordemDasDicas(p: Partida): Jogador[] {
  const v = vivos(p);
  const i = v.findIndex((j) => j.id === p.inicianteId);
  return i < 0 ? v : [...v.slice(i), ...v.slice(0, i)];
}

function contarVivos(jogadores: Jogador[]) {
  const v = jogadores.filter((j) => !j.eliminado);
  return { impostores: v.filter((j) => j.impostor).length, inocentes: v.filter((j) => !j.impostor).length };
}

const fim = (eliminadoId: number, eraImpostor: boolean, vencedor: Time, motivo: Motivo, chute?: string) =>
  ({ tipo: 'fim', eliminadoId, eraImpostor, vencedor, motivo, chute }) as const;

// ---------------------------------------------------------------- votação e desfecho

export function eliminarJogador(p: Partida, id: number): Partida {
  const jogadores = p.jogadores.map((j) => (j.id === id ? { ...j, eliminado: true } : j));
  const alvo = jogadores.find((j) => j.id === id);
  if (!alvo) return p;
  const base = { ...p, jogadores, fase: 'resultado' as const };

  if (alvo.impostor) return { ...base, resultado: { tipo: 'chute', eliminadoId: id } };
  if (p.config.modo === 'unica') return { ...base, resultado: fim(id, false, 'impostores', 'inocente-eliminado') };

  const c = contarVivos(jogadores);
  if (c.impostores >= c.inocentes) return { ...base, resultado: fim(id, false, 'impostores', 'impostores-maioria') };
  return { ...base, resultado: { tipo: 'continua', eliminadoId: id, eraImpostor: false } };
}

/** Última chance do impostor descoberto. O grupo valida se ele acertou. */
export function resolverChute(p: Partida, acertou: boolean, chute?: string): Partida {
  if (p.resultado?.tipo !== 'chute') return p;
  const id = p.resultado.eliminadoId;
  const texto = chute?.trim() || undefined;

  if (acertou) return { ...p, resultado: fim(id, true, 'impostores', 'impostor-acertou', texto) };
  if (p.config.modo === 'unica') return { ...p, resultado: fim(id, true, 'inocentes', 'impostor-errou', texto) };

  const c = contarVivos(p.jogadores);
  if (c.impostores === 0) return { ...p, resultado: fim(id, true, 'inocentes', 'impostor-errou', texto) };
  if (c.impostores >= c.inocentes) return { ...p, resultado: fim(id, true, 'impostores', 'impostores-maioria', texto) };
  return { ...p, resultado: { tipo: 'continua', eliminadoId: id, eraImpostor: true } };
}

/** Modo eliminação: volta para uma nova rodada de dicas com os sobreviventes. */
export function proximaRodada(p: Partida): Partida {
  return { ...p, fase: 'rodada', emDiscussao: false, resultado: null, rodada: p.rodada + 1, inicianteId: pick(vivos(p)).id };
}

// ---------------------------------------------------------------- utilidades

export function normalizar(texto: string): string {
  return texto
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '');
}

export const chuteConfere = (chute: string, palavra: string) =>
  normalizar(chute).length > 0 && normalizar(chute) === normalizar(palavra);

/** Garante que uma config vinda do localStorage é válida. */
export function sanearConfig(bruta: Partial<Config> | null | undefined): Config {
  const c = { ...CONFIG_PADRAO, ...(bruta ?? {}) };
  const jogadores = Array.isArray(c.jogadores)
    ? c.jogadores.filter((n) => typeof n === 'string').slice(0, MAX_JOGADORES)
    : CONFIG_PADRAO.jogadores;
  while (jogadores.length < MIN_JOGADORES) jogadores.push('');
  const categorias = (Array.isArray(c.categorias) ? c.categorias : []).filter((id) => TODAS_CATEGORIAS.includes(id));
  return {
    ...c,
    jogadores,
    categorias: categorias.length ? categorias : TODAS_CATEGORIAS,
    numImpostores: Math.min(Math.max(1, Number(c.numImpostores) || 1), maxImpostores(jogadores.length)),
    modo: c.modo === 'continua' ? 'continua' : 'unica',
  };
}
