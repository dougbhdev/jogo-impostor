import type { ReactNode } from 'react';

export function Secao({ titulo, extra, children }: { titulo: string; extra?: ReactNode; children: ReactNode }) {
  return (
    <section className="space-y-3">
      <div className="flex items-end justify-between gap-3">
        <h2 className="text-xs font-bold tracking-[0.14em] text-zinc-400 uppercase">{titulo}</h2>
        {extra}
      </div>
      {children}
    </section>
  );
}

export function Toggle({
  ativo,
  onChange,
  rotulo,
  descricao,
}: {
  ativo: boolean;
  onChange: (v: boolean) => void;
  rotulo: string;
  descricao?: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={ativo}
      onClick={() => onChange(!ativo)}
      className="flex w-full items-center gap-4 rounded-2xl bg-white/[0.04] p-4 text-left ring-1 ring-white/10 transition hover:bg-white/[0.07]"
    >
      <span className="flex-1">
        <span className="block font-semibold text-white">{rotulo}</span>
        {descricao && <span className="mt-0.5 block text-sm text-zinc-400">{descricao}</span>}
      </span>
      <span
        className={`relative h-8 w-14 shrink-0 rounded-full transition-colors ${ativo ? 'bg-emerald-500' : 'bg-zinc-700'}`}
      >
        <span
          className={`absolute top-1 left-1 size-6 rounded-full bg-white shadow transition-transform ${ativo ? 'translate-x-6' : ''}`}
        />
      </span>
    </button>
  );
}

export interface Opcao<T> {
  valor: T;
  rotulo: string;
  desabilitado?: boolean;
}

export function Segmentado<T extends string | number>({
  opcoes,
  valor,
  onChange,
  rotulo,
}: {
  opcoes: Opcao<T>[];
  valor: T;
  onChange: (v: T) => void;
  rotulo: string;
}) {
  return (
    <div role="radiogroup" aria-label={rotulo} className="flex flex-wrap gap-2">
      {opcoes.map((o) => {
        const sel = o.valor === valor;
        return (
          <button
            key={String(o.valor)}
            type="button"
            role="radio"
            aria-checked={sel}
            disabled={o.desabilitado}
            onClick={() => onChange(o.valor)}
            className={`min-h-12 flex-1 basis-[calc(33%-0.5rem)] rounded-xl px-3 font-semibold transition active:scale-95 disabled:opacity-30 ${
              sel ? 'bg-white text-zinc-950' : 'bg-white/[0.05] text-zinc-300 ring-1 ring-white/10 hover:bg-white/10'
            }`}
          >
            {o.rotulo}
          </button>
        );
      })}
    </div>
  );
}
