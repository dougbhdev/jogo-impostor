import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';
import { Button } from '../components/Button';
import { Screen } from '../components/Screen';
import { vibrar } from '../lib/feedback';
import { categoriaPorId } from '../lib/palavras';
import type { Partida } from '../types';

interface Props {
  partida: Partida;
  onAvancar: () => void;
  onSair: () => void;
}

/** Tempo mínimo segurando para liberar o "Entendi": um toque acidental não conta como "já viu". */
const TEMPO_PARA_LER_MS = 400;

/**
 * Revelação secreta em duas etapas:
 * 1. "Passe o celular para X" — confirma que a pessoa certa está com o aparelho.
 * 2. Carta virada: o papel só aparece ENQUANTO o dedo segura a tela, em qualquer ponto.
 * O pai remonta este componente (key) a cada jogador, zerando o estado.
 */
export function RevealScreen({ partida, onAvancar, onSair }: Props) {
  const total = partida.jogadores.length;
  const jogador = partida.jogadores[partida.revelacaoIndex];
  const ultimo = partida.revelacaoIndex === total - 1;
  const [etapa, setEtapa] = useState<'passar' | 'ver'>('passar');
  const [segurando, setSegurando] = useState(false);
  const [jaViu, setJaViu] = useState(false);

  const dedo = useRef<number | null>(null);

  const mostrar = () => {
    if (segurando) return;
    vibrar(12);
    setSegurando(true);
  };

  // Enquanto segura, escuta a janela toda: o dedo pode deslizar sem esconder o papel,
  // e soltar, trocar de app ou receber uma ligação sempre esconde.
  useEffect(() => {
    if (!segurando) return;
    const esconder = () => {
      dedo.current = null;
      setSegurando(false);
    };
    const aoSoltar = (e: globalThis.PointerEvent) => {
      if (e.pointerId === dedo.current) esconder();
    };
    const leitura = window.setTimeout(() => setJaViu(true), TEMPO_PARA_LER_MS);
    window.addEventListener('pointerup', aoSoltar);
    window.addEventListener('pointercancel', aoSoltar);
    window.addEventListener('keyup', esconder);
    window.addEventListener('blur', esconder);
    document.addEventListener('visibilitychange', esconder);
    return () => {
      window.clearTimeout(leitura);
      window.removeEventListener('pointerup', aoSoltar);
      window.removeEventListener('pointercancel', aoSoltar);
      window.removeEventListener('keyup', esconder);
      window.removeEventListener('blur', esconder);
      document.removeEventListener('visibilitychange', esconder);
    };
  }, [segurando]);

  const aoTocar = (e: PointerEvent) => {
    if (segurando || e.button !== 0 || (e.target as Element).closest('button')) return;
    dedo.current = e.pointerId;
    mostrar();
  };
  const aoTeclar = (e: KeyboardEvent) => {
    if (e.key !== ' ' && e.key !== 'Enter') return;
    e.preventDefault();
    mostrar();
  };

  const progresso = (
    <div className="flex items-center gap-1.5" aria-label={`Jogador ${partida.revelacaoIndex + 1} de ${total}`}>
      {partida.jogadores.map((j, i) => (
        <span
          key={j.id}
          className={`h-1.5 rounded-full transition-all ${
            i < partida.revelacaoIndex
              ? 'w-3 bg-zinc-500'
              : i === partida.revelacaoIndex
                ? 'w-6 bg-white'
                : 'w-3 bg-zinc-800'
          }`}
        />
      ))}
    </div>
  );

  if (etapa === 'passar') {
    return (
      <Screen
        titulo={`Revelação ${partida.revelacaoIndex + 1}/${total}`}
        onSair={onSair}
        acoes={
          <Button bloco onClick={() => setEtapa('ver')}>
            Sou {jogador.nome} — ver meu papel
          </Button>
        }
        className="items-center justify-center text-center"
      >
        {progresso}
        <div className="mt-10 text-6xl" aria-hidden>
          📱
        </div>
        <p className="mt-6 text-lg text-zinc-400">Passe o celular para</p>
        <h1 className="mt-1 font-display text-[clamp(2.75rem,14vw,4.5rem)] leading-none font-extrabold break-words">
          {jogador.nome}
        </h1>
        <p className="mt-6 max-w-xs text-sm text-zinc-500">Ninguém mais deve olhar para a tela.</p>
      </Screen>
    );
  }

  const impostor = jogador.impostor;
  const categoria = categoriaPorId(partida.categoriaId);
  const outros = partida.config.numImpostores - 1;

  return (
    <div className="segurar-tela" onPointerDown={aoTocar} onContextMenu={(e) => e.preventDefault()}>
      <Screen
        titulo={jogador.nome}
        onSair={onSair}
        acoes={
          <>
            <Button bloco disabled={!jaViu || segurando} onClick={onAvancar}>
              {ultimo ? 'Entendi — começar a rodada' : 'Entendi, ocultar e passar'}
            </Button>
            {/* Fica invisível em vez de sumir, para a carta não mudar de lugar sob o dedo. */}
            <Button
              bloco
              variante="fantasma"
              tamanho="sm"
              className={jaViu || segurando ? 'invisible' : ''}
              onClick={() => setEtapa('passar')}
            >
              Não sou {jogador.nome}
            </Button>
          </>
        }
      >
        <div className="flex flex-1 flex-col items-center justify-center gap-5 py-2">
          <div
            className="carta aspect-[3/4] w-full max-w-[19rem] max-h-[56dvh]"
            data-virada={segurando}
            role="button"
            tabIndex={0}
            aria-label="Segure para ver seu papel"
            onKeyDown={aoTeclar}
          >
            <div className="carta-miolo">
              {/* Frente: carta virada para baixo */}
              <div className="carta-face flex flex-col items-center justify-center gap-4 rounded-[2rem] bg-linear-to-br from-zinc-800 to-zinc-900 p-6 text-center ring-1 ring-white/10 shadow-2xl">
                <div
                  className="grid size-24 place-items-center rounded-full bg-white/5 text-5xl ring-1 ring-white/10"
                  aria-hidden
                >
                  👆
                </div>
                <div className="font-display text-2xl font-bold">Segure para ver</div>
                <div className="text-sm text-zinc-400">Solte para esconder</div>
              </div>

              {/* Verso: o papel */}
              {impostor ? (
                <div className="carta-face carta-verso flex flex-col items-center justify-center gap-3 rounded-[2rem] bg-linear-to-br from-rose-600 via-rose-700 to-fuchsia-800 p-6 text-center shadow-[0_20px_80px_-20px_rgb(244_63_94/0.8)]">
                  <div className="text-6xl" aria-hidden>
                    🕵️
                  </div>
                  <div className="text-sm font-bold tracking-[0.2em] text-rose-100/80 uppercase">Você é o</div>
                  <div className="font-display text-5xl leading-none font-extrabold">IMPOSTOR</div>
                  {partida.config.dicaCategoria ? (
                    <div className="mt-3 rounded-2xl bg-black/25 px-4 py-2">
                      <div className="text-xs tracking-wide text-rose-100/70 uppercase">Categoria</div>
                      <div className="text-xl font-bold">
                        {categoria?.emoji} {partida.categoriaNome}
                      </div>
                    </div>
                  ) : (
                    <div className="mt-3 text-sm text-rose-100/80">Sem dica de categoria. Boa sorte!</div>
                  )}
                  <p className="mt-1 text-sm leading-snug text-rose-100/80">
                    Disfarce. Ouça as dicas e tente descobrir a palavra.
                    {outros > 0 && ' Há outro impostor — mas você não sabe quem.'}
                  </p>
                </div>
              ) : (
                <div className="carta-face carta-verso flex flex-col items-center justify-center gap-3 rounded-[2rem] bg-linear-to-br from-sky-500 via-sky-600 to-emerald-600 p-6 text-center shadow-[0_20px_80px_-20px_rgb(14_165_233/0.8)]">
                  <div className="text-sm font-bold tracking-[0.2em] text-sky-50/80 uppercase">A palavra secreta é</div>
                  <div className="font-display text-[clamp(2rem,11vw,3.25rem)] leading-[1.05] font-extrabold break-words">
                    {partida.palavra}
                  </div>
                  <div className="mt-2 rounded-full bg-black/20 px-3 py-1 text-sm font-semibold">
                    {categoria?.emoji} {partida.categoriaNome}
                  </div>
                  <p className="mt-2 text-sm text-sky-50/85">Você é inocente. Dê dicas sem entregar a palavra.</p>
                </div>
              )}
            </div>
          </div>
          <p className="text-center text-sm text-zinc-500">
            {segurando
              ? 'Solte o dedo para esconder.'
              : jaViu
                ? 'Memorizou? Então passe adiante.'
                : 'Deixe o dedo em qualquer lugar da tela.'}
          </p>
        </div>
      </Screen>
    </div>
  );
}
