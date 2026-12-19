import { useEffect } from 'react';

/** Mantém a tela acesa durante a partida (quando o navegador suporta). */
export function useWakeLock(ativo: boolean) {
  useEffect(() => {
    if (!ativo || !('wakeLock' in navigator)) return;
    let lock: WakeLockSentinel | null = null;
    let cancelado = false;

    const pedir = async () => {
      try {
        const l = await navigator.wakeLock.request('screen');
        if (cancelado) l.release();
        else lock = l;
      } catch {
        /* negado ou fora de HTTPS */
      }
    };
    const aoVoltar = () => document.visibilityState === 'visible' && pedir();

    pedir();
    document.addEventListener('visibilitychange', aoVoltar);
    return () => {
      cancelado = true;
      document.removeEventListener('visibilitychange', aoVoltar);
      lock?.release();
    };
  }, [ativo]);
}
