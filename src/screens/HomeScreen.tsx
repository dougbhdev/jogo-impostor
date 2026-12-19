import { useState } from 'react';
import { Button } from '../components/Button';
import { Modal } from '../components/Modal';
import { Screen } from '../components/Screen';
import { ranking } from '../lib/placar';
import type { Placar } from '../types';

interface Props {
  placar: Placar;
  palavrasUsadas: number;
  partidaEmAndamento: boolean;
  onNovoJogo: () => void;
  onContinuar: () => void;
  onComoJogar: () => void;
  onNovaNoite: () => void;
}

export function HomeScreen({
  placar,
  palavrasUsadas,
  partidaEmAndamento,
  onNovoJogo,
  onContinuar,
  onComoJogar,
  onNovaNoite,
}: Props) {
  const [confirmarZerar, setConfirmarZerar] = useState(false);
  const lista = ranking(placar).slice(0, 8);
  const totalPartidas = placar.impostores + placar.inocentes;

  return (
    <Screen
      acoes={
        <>
          {partidaEmAndamento && (
            <Button bloco variante="impostor" onClick={onContinuar}>
              Continuar partida
            </Button>
          )}
          <Button bloco variante={partidaEmAndamento ? 'secundario' : 'primario'} onClick={onNovoJogo}>
            Novo jogo
          </Button>
          <Button bloco variante="fantasma" tamanho="md" onClick={onComoJogar}>
            Como jogar
          </Button>
        </>
      }
    >
      <div className="flex flex-col items-center pt-6 pb-6 text-center">
        <div className="mb-4 text-6xl" aria-hidden>
          🕵️
        </div>
        <h1 className="titulo-impostor font-display text-[clamp(3.5rem,18vw,5.5rem)] leading-[0.9] font-extrabold tracking-tight">
          IMPOSTOR
        </h1>
        <p className="mt-4 max-w-xs text-lg text-zinc-400">
          Todos sabem a palavra. <span className="text-white">Menos um.</span>
        </p>
      </div>

      {totalPartidas > 0 ? (
        <section className="space-y-4 rounded-3xl bg-white/[0.04] p-5 ring-1 ring-white/10">
          <div className="flex items-center justify-between">
            <h2 className="text-xs font-bold tracking-[0.14em] text-zinc-400 uppercase">Placar da noite</h2>
            <button
              type="button"
              onClick={() => setConfirmarZerar(true)}
              className="text-xs font-semibold text-zinc-500 underline-offset-4 hover:text-zinc-300 hover:underline"
            >
              Nova noite
            </button>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <PlacarTime rotulo="Impostores" valor={placar.impostores} cor="from-rose-500/25 to-fuchsia-600/25 text-rose-200" />
            <PlacarTime rotulo="Inocentes" valor={placar.inocentes} cor="from-sky-500/25 to-emerald-500/25 text-emerald-200" />
          </div>

          {lista.length > 0 && (
            <ol className="divide-y divide-white/5">
              {lista.map(([nome, pts], i) => (
                <li key={nome} className="flex items-center gap-3 py-2">
                  <span className="w-6 text-center text-sm font-bold text-zinc-500">{i === 0 && pts > 0 ? '👑' : i + 1}</span>
                  <span className="flex-1 truncate font-medium">{nome}</span>
                  <span className="font-display text-lg font-bold tabular-nums">{pts}</span>
                </li>
              ))}
            </ol>
          )}

          {placar.historico.length > 0 && (
            <div>
              <h3 className="mb-2 text-xs font-bold tracking-[0.14em] text-zinc-500 uppercase">Últimas partidas</h3>
              <ul className="space-y-1.5 text-sm">
                {placar.historico.slice(0, 4).map((h) => (
                  <li key={h.id} className="flex items-center gap-2 text-zinc-400">
                    <span
                      className={`size-2 shrink-0 rounded-full ${h.vencedor === 'impostores' ? 'bg-rose-500' : 'bg-emerald-500'}`}
                    />
                    <span className="truncate">
                      <span className="text-zinc-200">{h.palavra}</span> · impostor: {h.impostores.join(' e ')}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}
          <p className="text-xs text-zinc-500">
            {palavrasUsadas} {palavrasUsadas === 1 ? 'palavra já saiu' : 'palavras já saíram'} — elas não se repetem
            até a próxima noite.
          </p>
        </section>
      ) : (
        <div className="rounded-3xl border border-dashed border-white/10 p-5 text-center text-sm text-zinc-500">
          3 a 12 jogadores · um celular passando de mão em mão
        </div>
      )}

      <Modal
        aberto={confirmarZerar}
        onFechar={() => setConfirmarZerar(false)}
        titulo="Começar nova noite?"
        acoes={
          <>
            <Button
              bloco
              variante="perigo"
              onClick={() => {
                onNovaNoite();
                setConfirmarZerar(false);
              }}
            >
              Zerar placar e palavras
            </Button>
            <Button bloco variante="fantasma" tamanho="md" onClick={() => setConfirmarZerar(false)}>
              Cancelar
            </Button>
          </>
        }
      >
        <p>O placar e o histórico serão apagados e todas as palavras voltam ao baralho. Os nomes salvos continuam.</p>
      </Modal>
    </Screen>
  );
}

function PlacarTime({ rotulo, valor, cor }: { rotulo: string; valor: number; cor: string }) {
  return (
    <div className={`rounded-2xl bg-linear-to-br p-4 ${cor}`}>
      <div className="text-xs font-semibold tracking-wide uppercase opacity-80">{rotulo}</div>
      <div className="font-display text-4xl font-extrabold text-white tabular-nums">{valor}</div>
    </div>
  );
}
