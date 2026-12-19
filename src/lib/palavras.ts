import dados from '../data/palavras.json';
import type { Categoria } from '../types';

export const CATEGORIAS: Categoria[] = dados;

export const TODAS_CATEGORIAS = CATEGORIAS.map((c) => c.id);

export function categoriaPorId(id: string): Categoria | undefined {
  return CATEGORIAS.find((c) => c.id === id);
}
