import type { ButtonHTMLAttributes } from 'react';

type Variante = 'primario' | 'secundario' | 'fantasma' | 'impostor' | 'inocente' | 'perigo';
type Tamanho = 'lg' | 'md' | 'sm';

const variantes: Record<Variante, string> = {
  primario: 'bg-white text-zinc-950 hover:bg-zinc-200 shadow-[0_10px_40px_-12px_rgb(255_255_255/0.45)]',
  secundario: 'bg-white/[0.07] text-white ring-1 ring-inset ring-white/15 hover:bg-white/[0.12]',
  fantasma: 'text-zinc-400 hover:text-white hover:bg-white/5',
  impostor:
    'bg-linear-to-br from-rose-500 to-fuchsia-600 text-white shadow-[0_10px_40px_-12px_rgb(244_63_94/0.7)] hover:brightness-110',
  inocente:
    'bg-linear-to-br from-sky-500 to-emerald-500 text-white shadow-[0_10px_40px_-12px_rgb(16_185_129/0.7)] hover:brightness-110',
  perigo: 'bg-rose-500/10 text-rose-300 ring-1 ring-inset ring-rose-500/30 hover:bg-rose-500/20',
};

const tamanhos: Record<Tamanho, string> = {
  lg: 'min-h-14 px-6 text-lg',
  md: 'min-h-12 px-5 text-base',
  sm: 'min-h-10 px-4 text-sm',
};

interface Props extends ButtonHTMLAttributes<HTMLButtonElement> {
  variante?: Variante;
  tamanho?: Tamanho;
  bloco?: boolean;
}

export function Button({ variante = 'primario', tamanho = 'lg', bloco, className = '', type = 'button', ...resto }: Props) {
  return (
    <button
      type={type}
      className={`inline-flex items-center justify-center gap-2 rounded-2xl font-semibold tracking-tight transition duration-150 select-none active:scale-[0.97] disabled:pointer-events-none disabled:opacity-35 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white ${variantes[variante]} ${tamanhos[tamanho]} ${bloco ? 'w-full' : ''} ${className}`}
      {...resto}
    />
  );
}
