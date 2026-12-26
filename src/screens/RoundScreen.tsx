import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { Button } from '../components/Button';
import { Screen } from '../components/Screen';
import { bipe, vibrar } from '../lib/feedback';
import { ordemDasDicas } from '../lib/game';
import { formatarTempo, useCountdown } from '../hooks/useCountdown';
import type { Partida } from '../types';

interface Props {
  partida: Partida;
  onVotar: () => void;
  onSair: () => void;
}

export function RoundScreen({ partida, onVotar, onSair }: Props) {
  const [etapa, setEtapa] = useState<'dicas' | 'discussao'>(partida.emDiscussao ? 'discussao' : 'dicas');
  const [rodadaDicas, setRodadaDicas] = useState(1);
  const ordem = ordemDasDicas(partida);
  const iniciante = ordem[0];
  const meta = partida.config.rodadasDicas;
  const atingiuMeta = meta === 0 || rodadaDicas >= meta;
  const titulo = partida.config.modo === 'continua' ? `Rodada ${partida.rodada}` : 'Rodada';

  if (etapa === 'discussao') {
    return (
      <Screen
        titulo={`${titulo} · Discussão`}
        onSair={onSair}
        acoes={
          <>
            <Button bloco variante="impostor" onClick={onVotar}>
              Iniciar votação
            </Button>
            <Button bloco variante="fantasma" tamanho="sm" onClick={() => setEtapa('dicas')}>
              Voltar às dicas
            </Button>
          </>
        }
        className="items-center justify-center text-center"
      >
        <h1 className="font-display text-4xl font-extrabold">Quem é o impostor?</h1>
        <p className="mt-2 text-zinc-400">Acusem, defendam-se, blefem.</p>
        {partida.config.cronometro > 0 ? (
          <Cronometro segundos={partida.config.cronometro} />
        ) : (
          <div className="mt-10 rounded-3xl bg-white/[0.04] px-6 py-8 ring-1 ring-white/10">
            <div className="text-5xl" aria-hidden>
              🗣️
            </div>
            <p className="mt-3 text-lg font-semibold">Discussão livre</p>
            <p className="text-sm text-zinc-400">Votem quando estiverem prontos.</p>
          </div>
        )}
      </Screen>
    );
  }

  return (
    <Screen
      titulo={titulo}
      onSair={onSair}
      acoes={
        <>
          <Button bloco variante={atingiuMeta ? 'primario' : 'secundario'} onClick={() => setEtapa('discussao')}>
            Ir para a discussão
          </Button>
          <Button
            bloco
            variante={atingiuMeta ? 'secundario' : 'primario'}
            tamanho={atingiuMeta ? 'md' : 'lg'}
            onClick={() => setRodadaDicas((r) => r + 1)}
          >
            {atingiuMeta ? 'Mais uma rodada de dicas' : 'Próxima rodada de dicas'}
          </Button>
        </>
      }
    >
      <div className="space-y-6 pt-2">
        <div className="flex items-center justify-between text-sm">
          <span className="font-semibold text-zinc-300">
            Dicas · rodada {rodadaDicas}
            {meta > 0 && <span className="text-zinc-500"> de {meta}</span>}
          </span>
          <span className="text-zinc-500">{ordem.length} jogando</span>
        </div>

        <div className="animate-pop rounded-3xl bg-linear-to-br from-amber-300 to-orange-400 p-6 text-zinc-950 shadow-[0_20px_60px_-20px_rgb(251_191_36/0.6)]">
          <div className="text-sm font-bold tracking-[0.15em] uppercase opacity-70">
            {rodadaDicas === 1 ? 'Quem começa' : 'Começa de novo'}
          </div>
          <div className="mt-1 font-display text-5xl leading-none font-extrabold break-words">{iniciante?.nome}</div>
          <div className="mt-2 text-sm font-medium opacity-75">e segue em sentido horário ↻</div>
        </div>

        <ol className="grid grid-cols-2 gap-2">
          {ordem.map((j, i) => (
            <li
              key={j.id}
              className={`flex items-center gap-2.5 rounded-xl px-3 py-2.5 ${i === 0 ? 'bg-amber-300/15 ring-1 ring-amber-300/40' : 'bg-white/[0.04]'}`}
            >
              <span className="grid size-7 shrink-0 place-items-center rounded-full bg-white/10 text-xs font-bold">
                {i + 1}
              </span>
              <span className="truncate font-medium">{j.nome}</span>
            </li>
          ))}
        </ol>

        <div className="rounded-2xl bg-white/[0.04] p-4 ring-1 ring-white/10">
          <h2 className="text-xs font-bold tracking-[0.14em] text-zinc-400 uppercase">Regra de ouro</h2>
          <ul className="mt-2 space-y-1.5 text-sm text-zinc-300">
            <li>☝️ Só <strong className="text-white">uma palavra</strong> por pessoa.</li>
            <li>🎯 Nem óbvia demais, nem vaga demais.</li>
            <li>🚫 Sem repetir dicas nem usar parte da palavra secreta.</li>
          </ul>
        </div>
      </div>
    </Screen>
  );
}

function Cronometro({ segundos }: { segundos: number }) {
  const { restanteMs, rodando, acabou, progresso, iniciar, pausar, reiniciar, adicionar } = useCountdown(segundos);

  useEffect(() => {
    iniciar();
  }, [iniciar]);

  useEffect(() => {
    if (!acabou) return;
    bipe();
    vibrar([300, 120, 300, 120, 300]);
  }, [acabou]);

  const raio = 92;
  const circ = 2 * Math.PI * raio;
  const urgente = restanteMs <= 10_000;

  return (
    <div className="mt-8 flex flex-col items-center gap-6">
      {/* Alerta visual: o iPhone não vibra sem toque, e em grupo barulhento o bipe pode passar batido. */}
      {acabou &&
        createPortal(
          <div aria-hidden className="pointer-events-none fixed inset-0 z-30 animate-alerta bg-rose-500" />,
          document.body,
        )}
      {acabou && (
        <p role="alert" className="sr-only">
          Tempo esgotado!
        </p>
      )}
      <div className={`relative size-60 ${acabou ? 'animate-tremer' : ''}`}>
        <svg viewBox="0 0 200 200" className="size-full -rotate-90">
          <circle cx="100" cy="100" r={raio} fill="none" stroke="rgb(255 255 255 / 0.08)" strokeWidth="10" />
          <circle
            cx="100"
            cy="100"
            r={raio}
            fill="none"
            stroke={urgente ? '#f43f5e' : '#38bdf8'}
            strokeWidth="10"
            strokeLinecap="round"
            strokeDasharray={circ}
            strokeDashoffset={circ * (1 - Math.min(1, progresso))}
            className="transition-[stroke-dashoffset] duration-200 ease-linear"
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span
            role="timer"
            aria-live="off"
            className={`font-display text-6xl font-extrabold tabular-nums ${urgente ? 'text-rose-400' : ''} ${!rodando && !acabou ? 'animate-pulsar' : ''}`}
          >
            {acabou ? '0:00' : formatarTempo(restanteMs)}
          </span>
          <span className="mt-1 text-sm text-zinc-500">{acabou ? 'Tempo esgotado!' : rodando ? 'discutindo…' : 'pausado'}</span>
        </div>
      </div>
      <div className="flex gap-2">
        {acabou ? (
          <Button variante="secundario" tamanho="md" onClick={reiniciar}>
            ↺ Reiniciar
          </Button>
        ) : (
          <Button variante="secundario" tamanho="md" onClick={rodando ? pausar : iniciar} className="min-w-32">
            {rodando ? '❚❚ Pausar' : '▶ Continuar'}
          </Button>
        )}
        <Button
          variante="secundario"
          tamanho="md"
          onClick={() => {
            adicionar(30_000);
            if (acabou) iniciar();
          }}
        >
          +30s
        </Button>
      </div>
    </div>
  );
}
