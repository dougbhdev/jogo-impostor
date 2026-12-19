import { useState } from 'react';
import { Button } from '../components/Button';
import { Modal } from '../components/Modal';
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
 * Votação aberta: o grupo aponta e alguém registra os votos tocando nos nomes.
 * Com um toque só já dá para marcar o escolhido; o contador ajuda em grupos grandes.
 */
export function VoteScreen({ partida, onEliminar, onVoltar, onSair }: Props) {
  const candidatos = vivos(partida);
  const [votos, setVotos] = useState<Record<number, number>>({});
  const [confirmar, setConfirmar] = useState(false);

  const maximo = Math.max(0, ...Object.values(votos));
  const lideres = candidatos.filter((j) => maximo > 0 && (votos[j.id] ?? 0) === maximo);
  const escolhido = lideres.length === 1 ? lideres[0] : null;
  const totalVotos = Object.values(votos).reduce((a, b) => a + b, 0);

  const somar = (id: number, delta: number) => {
    vibrar(8);
    setVotos((v) => ({ ...v, [id]: Math.max(0, (v[id] ?? 0) + delta) }));
  };

  return (
    <Screen
      titulo="Votação"
      onSair={onSair}
      acoes={
        <>
          {lideres.length > 1 && (
            <p className="text-center text-sm font-medium text-amber-300">
              Empate entre {lideres.map((l) => l.nome).join(' e ')}. Desempatem ou votem de novo.
            </p>
          )}
          <Button bloco variante="impostor" disabled={!escolhido} onClick={() => setConfirmar(true)}>
            {escolhido ? `Eliminar ${escolhido.nome}` : 'Registre os votos'}
          </Button>
          <Button bloco variante="fantasma" tamanho="sm" onClick={onVoltar}>
            Voltar para a discussão
          </Button>
        </>
      }
    >
      <div className="pt-2">
        <h1 className="font-display text-3xl font-extrabold">Quem recebeu mais votos?</h1>
        <p className="mt-1 text-zinc-400">
          Contem até três e todos apontam. Toque no nome para somar um voto.
        </p>

        <ul className="mt-6 space-y-2">
          {candidatos.map((j) => {
            const v = votos[j.id] ?? 0;
            const lider = escolhido?.id === j.id;
            const largura = totalVotos ? (v / totalVotos) * 100 : 0;
            return (
              <li key={j.id} className="flex items-stretch gap-2">
                <button
                  type="button"
                  onClick={() => somar(j.id, 1)}
                  className={`relative flex min-h-16 flex-1 items-center gap-3 overflow-hidden rounded-2xl px-4 text-left transition active:scale-[0.98] ${
                    lider ? 'bg-rose-500/15 ring-2 ring-rose-400' : 'bg-white/[0.05] ring-1 ring-white/10 hover:bg-white/[0.08]'
                  }`}
                >
                  <span
                    aria-hidden
                    className={`absolute inset-y-0 left-0 transition-[width] duration-300 ${lider ? 'bg-rose-500/20' : 'bg-white/[0.06]'}`}
                    style={{ width: `${largura}%` }}
                  />
                  <span className="relative flex-1 truncate text-lg font-semibold">{j.nome}</span>
                  <span className="relative font-display text-3xl font-extrabold tabular-nums">{v}</span>
                </button>
                <button
                  type="button"
                  onClick={() => somar(j.id, -1)}
                  disabled={v === 0}
                  aria-label={`Tirar um voto de ${j.nome}`}
                  className="grid w-12 shrink-0 place-items-center rounded-2xl bg-white/[0.04] text-2xl text-zinc-400 ring-1 ring-white/10 hover:text-white disabled:opacity-20"
                >
                  −
                </button>
              </li>
            );
          })}
        </ul>
        {totalVotos > 0 && (
          <button
            type="button"
            onClick={() => setVotos({})}
            className="mt-4 text-sm text-zinc-500 underline-offset-4 hover:text-zinc-300 hover:underline"
          >
            Zerar votos
          </button>
        )}
      </div>

      <Modal
        aberto={confirmar && !!escolhido}
        onFechar={() => setConfirmar(false)}
        titulo={`Eliminar ${escolhido?.nome}?`}
        acoes={
          <>
            <Button
              bloco
              variante="impostor"
              onClick={() => {
                if (!escolhido) return;
                vibrar([40, 60, 120]);
                onEliminar(escolhido.id);
              }}
            >
              Revelar o papel
            </Button>
            <Button bloco variante="fantasma" tamanho="md" onClick={() => setConfirmar(false)}>
              Cancelar
            </Button>
          </>
        }
      >
        <p>O papel de {escolhido?.nome} será revelado para todos. Não tem volta!</p>
      </Modal>
    </Screen>
  );
}
