/** Inteiro uniforme em [0, n). Usa crypto.getRandomValues (disponível mesmo fora de HTTPS). */
export function randInt(n: number): number {
  const limite = Math.floor(0x100000000 / n) * n;
  const buf = new Uint32Array(1);
  do crypto.getRandomValues(buf);
  while (buf[0] >= limite);
  return buf[0] % n;
}

export function pick<T>(lista: readonly T[]): T {
  return lista[randInt(lista.length)];
}

export function shuffle<T>(lista: readonly T[]): T[] {
  const copia = [...lista];
  for (let i = copia.length - 1; i > 0; i--) {
    const j = randInt(i + 1);
    [copia[i], copia[j]] = [copia[j], copia[i]];
  }
  return copia;
}

export function uid(): string {
  return Date.now().toString(36) + randInt(0xffffff).toString(36);
}
