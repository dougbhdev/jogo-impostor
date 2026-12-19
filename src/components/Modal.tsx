import { useEffect, type ReactNode } from 'react';

interface Props {
  aberto: boolean;
  onFechar: () => void;
  titulo: ReactNode;
  children: ReactNode;
  acoes?: ReactNode;
}

/** Bottom sheet no celular, diálogo centralizado em telas maiores. */
export function Modal({ aberto, onFechar, titulo, children, acoes }: Props) {
  useEffect(() => {
    if (!aberto) return;
    const aoTeclar = (e: KeyboardEvent) => e.key === 'Escape' && onFechar();
    window.addEventListener('keydown', aoTeclar);
    return () => window.removeEventListener('keydown', aoTeclar);
  }, [aberto, onFechar]);

  if (!aberto) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center" role="dialog" aria-modal="true">
      <button
        type="button"
        aria-label="Fechar"
        className="absolute inset-0 bg-black/70 backdrop-blur-sm"
        onClick={onFechar}
      />
      <div className="relative flex max-h-[88dvh] w-full max-w-md animate-entrar flex-col rounded-t-3xl bg-painel ring-1 ring-white/10 sm:rounded-3xl">
        <div className="flex items-center justify-between gap-3 px-6 pt-5 pb-3">
          <h2 className="font-display text-2xl font-bold">{titulo}</h2>
          <button
            type="button"
            onClick={onFechar}
            aria-label="Fechar"
            className="grid size-9 place-items-center rounded-full bg-white/5 text-xl text-zinc-400 hover:text-white"
          >
            ×
          </button>
        </div>
        <div className="overflow-y-auto px-6 pb-4 text-zinc-300">{children}</div>
        {acoes && (
          <div className="space-y-2.5 px-6 pt-2 pb-[max(env(safe-area-inset-bottom),1.5rem)]">{acoes}</div>
        )}
      </div>
    </div>
  );
}
