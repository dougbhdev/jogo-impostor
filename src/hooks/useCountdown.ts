import { useCallback, useEffect, useRef, useState } from 'react';

/** Cronômetro regressivo baseado em relógio (não acumula atraso do setInterval). */
export function useCountdown(totalSegundos: number) {
  const [restanteMs, setRestanteMs] = useState(totalSegundos * 1000);
  const [rodando, setRodando] = useState(false);
  const fimRef = useRef(0);
  const restanteRef = useRef(restanteMs);
  restanteRef.current = restanteMs;

  useEffect(() => {
    if (!rodando) return;
    fimRef.current = Date.now() + restanteRef.current;
    const t = window.setInterval(() => {
      const r = Math.max(0, fimRef.current - Date.now());
      setRestanteMs(r);
      if (r === 0) setRodando(false);
    }, 200);
    return () => window.clearInterval(t);
  }, [rodando]);

  // Se já estiver zerado, o efeito acima para o cronômetro no primeiro tique.
  const iniciar = useCallback(() => setRodando(true), []);
  const pausar = useCallback(() => setRodando(false), []);
  const reiniciar = useCallback(() => {
    setRodando(false);
    setRestanteMs(totalSegundos * 1000);
  }, [totalSegundos]);
  const adicionar = useCallback((ms: number) => {
    fimRef.current += ms;
    setRestanteMs((r) => r + ms);
  }, []);

  return {
    restanteMs,
    rodando,
    acabou: restanteMs === 0,
    progresso: totalSegundos > 0 ? restanteMs / (totalSegundos * 1000) : 0,
    iniciar,
    pausar,
    reiniciar,
    adicionar,
  };
}

export function formatarTempo(ms: number): string {
  const s = Math.ceil(ms / 1000);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}
