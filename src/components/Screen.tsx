import type { ReactNode } from 'react';

interface Props {
  titulo?: ReactNode;
  /** Botão "voltar" (seta) à esquerda. */
  onVoltar?: () => void;
  /** Botão "sair" (×) à direita, usado durante a partida. */
  onSair?: () => void;
  extra?: ReactNode;
  /** Barra de ações fixa no rodapé (botões grandes ao alcance do polegar). */
  acoes?: ReactNode;
  children: ReactNode;
  className?: string;
}

export function Screen({ titulo, onVoltar, onSair, extra, acoes, children, className = '' }: Props) {
  const temCabecalho = titulo || onVoltar || onSair || extra;
  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-md flex-col px-5 pt-[max(env(safe-area-inset-top),1rem)]">
      {temCabecalho && (
        <header className="flex h-12 shrink-0 items-center gap-2">
          {onVoltar && <IconeBotao rotulo="Voltar" onClick={onVoltar} icone="‹" />}
          <div className="min-w-0 flex-1 truncate text-sm font-semibold tracking-wide text-zinc-400 uppercase">
            {titulo}
          </div>
          {extra}
          {onSair && <IconeBotao rotulo="Sair da partida" onClick={onSair} icone="×" />}
        </header>
      )}
      <main className={`flex flex-1 flex-col animate-entrar ${className}`}>{children}</main>
      {acoes && (
        <div className="sticky bottom-0 -mx-5 mt-4 space-y-2.5 bg-linear-to-t from-noite via-noite/95 to-transparent px-5 pt-6 pb-[max(env(safe-area-inset-bottom),1.25rem)]">
          {acoes}
        </div>
      )}
    </div>
  );
}

function IconeBotao({ rotulo, onClick, icone }: { rotulo: string; onClick: () => void; icone: string }) {
  return (
    <button
      type="button"
      aria-label={rotulo}
      title={rotulo}
      onClick={onClick}
      className="grid size-10 shrink-0 place-items-center rounded-full bg-white/5 text-2xl leading-none text-zinc-300 transition hover:bg-white/10 hover:text-white active:scale-95"
    >
      {icone}
    </button>
  );
}
