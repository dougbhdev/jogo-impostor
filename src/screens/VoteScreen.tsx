import { useState } from 'react';
import { Button } from '../components/Button';
import { Screen } from '../components/Screen';
import { vibrar } from '../lib/feedback';
import { vivos } from '../lib/game';
import type { Partida } from '../types';

interface Props {
  partida: Partida;
  onEliminar: (id: number) => void;
  onVoltar: () => void;
  onSair: () => void;
}

/**
 * Votação aberta: todos apontam ao mesmo tempo e alguém toca em quem recebeu mais votos.
 * Escolher e confirmar são dois toques separados, então não precisa de outra confirmação.
 */
export function VoteScreen({ partida, onEliminar, onVoltar, onSair }: Props) {
  const candidatos = vivos(partida);
  const [escolhidoId, setEscolhidoId] = useState<number | null>(null);
  const escolhido = candidatos.find((j) => j.id === escolhidoId);
  // Grupos grandes em duas colunas, para caber sem rolagem.
  const emGrade = candidatos.length > 6;

  return (
    <Screen
      titulo="Votação"
      onSair={onSair}
      acoes={
        <>
          <Button
            bloco
            variante="impostor"
            disabled={!escolhido}
            onClick={() => {
              if (!escolhido) return;
              vibrar([40, 60, 120]);
              onEliminar(escolhido.id);
            }}
          >
            <span className="truncate">{escolhido ? `Eliminar ${escolhido.nome}` : 'Escolha um jogador'}</span>
          </Button>
          <Button bloco variante="fantasma" tamanho="md" onClick={onVoltar}>
            Deu empate? Voltar à discussão
          </Button>
        </>
      }
    >
      <div className="pt-2">
        <h1 className="font-display text-3xl font-extrabold">Quem é o impostor?</h1>
        <p className="mt-1 text-zinc-400">Apontem juntos e toque no mais votado.</p>

        <div
          role="radiogroup"
          aria-label="Jogador mais votado"
          className={`mt-5 grid gap-2 ${emGrade ? 'grid-cols-2' : 'grid-cols-1'}`}
        >
          {candidatos.map((j) => {
            const sel = j.id === escolhidoId;
            return (
              <button
                key={j.id}
                type="button"
                role="radio"
                aria-checked={sel}
                onClick={() => {
                  vibrar(8);
                  setEscolhidoId(j.id);
                }}
                className={`flex min-w-0 items-center gap-2 rounded-2xl text-left transition active:scale-[0.98] ${
                  emGrade ? 'min-h-12 px-3' : 'min-h-16 px-4'
                } ${
                  sel
                    ? 'bg-rose-500/25 ring-2 ring-rose-400'
                    : 'bg-white/[0.05] ring-1 ring-white/10 hover:bg-white/[0.08]'
                }`}
              >
                <span className={`min-w-0 flex-1 truncate font-semibold ${emGrade ? 'text-base' : 'text-xl'}`}>
                  {j.nome}
                </span>
                {/* Em duas colunas o espaço fica para o nome; a cor já marca a escolha. */}
                {(sel || !emGrade) && (
                  <span
                    aria-hidden
                    className={`grid shrink-0 place-items-center rounded-full text-sm font-bold ${
                      emGrade ? 'size-5' : 'size-7'
                    } ${sel ? 'bg-rose-500 text-white' : 'ring-2 ring-white/15'}`}
                  >
                    {sel && '✓'}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>
    </Screen>
  );
}
