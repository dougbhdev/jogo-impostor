import { useState } from 'react';
import { Button } from '../components/Button';
import { Screen } from '../components/Screen';
import { vibrar } from '../lib/feedback';
import { chuteConfere, vivos } from '../lib/game';
import { categoriaPorId } from '../lib/palavras';
import { PONTOS_IMPOSTOR, PONTOS_INOCENTE } from '../lib/placar';
import type { Motivo, Partida, Placar } from '../types';

interface Props {
  partida: Partida;
  placar: Placar;
  onChute: (acertou: boolean, chute?: string) => void;
  onProximaRodada: () => void;
  onJogarNovamente: () => void;
  onConfigurar: () => void;
  onInicio: () => void;
}

export function ResultScreen(props: Props) {
  const r = props.partida.resultado;
  if (!r) return null;
  if (r.tipo === 'chute') return <ChuteFinal {...props} eliminadoId={r.eliminadoId} />;
  if (r.tipo === 'continua') return <JogoContinua {...props} eliminadoId={r.eliminadoId} eraImpostor={r.eraImpostor} />;
  return <FimDeJogo {...props} />;
}

const nomeDe = (p: Partida, id: number) => p.jogadores.find((j) => j.id === id)?.nome ?? '?';

// ---------------------------------------------------------------- impostor descoberto

function ChuteFinal({ partida, onChute, eliminadoId }: Props & { eliminadoId: number }) {
  const nome = nomeDe(partida, eliminadoId);
  const [chute, setChute] = useState('');
  const [revelado, setRevelado] = useState(false);
  const digitou = chute.trim().length > 0;
  const confere = chuteConfere(chute, partida.palavra);

  return (
    <Screen
      titulo="Impostor descoberto"
      acoes={
        revelado ? (
          <>
            <p className="text-center text-sm text-zinc-400">O grupo decide: o impostor acertou?</p>
            <div className="grid grid-cols-2 gap-2.5">
              <Button variante={digitou && confere ? 'impostor' : 'secundario'} onClick={() => onChute(true, chute)}>
                Acertou
              </Button>
              <Button variante={digitou && !confere ? 'inocente' : 'secundario'} onClick={() => onChute(false, chute)}>
                Errou
              </Button>
            </div>
          </>
        ) : (
          <Button
            bloco
            onClick={() => {
              vibrar(30);
              setRevelado(true);
            }}
          >
            {digitou ? 'Conferir o chute' : 'Ele já chutou em voz alta — revelar'}
          </Button>
        )
      }
    >
      <div className="flex flex-col items-center pt-6 text-center">
        <div className="animate-pop text-7xl" aria-hidden>
          🕵️
        </div>
        <p className="mt-4 text-lg text-zinc-400">Pegaram! {nome} era</p>
        <h1 className="animate-pop font-display text-5xl font-extrabold text-rose-400 [animation-delay:120ms]">
          O IMPOSTOR
        </h1>

        <div className="mt-8 w-full rounded-3xl bg-white/[0.04] p-5 text-left ring-1 ring-white/10">
          <h2 className="font-display text-xl font-bold">🎯 Última chance</h2>
          <p className="mt-1 text-sm text-zinc-400">
            {nome}, qual é a palavra secreta? Se acertar, o impostor vence mesmo assim.
            {partida.config.dicaCategoria && (
              <>
                {' '}
                Categoria: <strong className="text-zinc-200">{partida.categoriaNome}</strong>.
              </>
            )}
          </p>
          <input
            value={chute}
            onChange={(e) => setChute(e.target.value)}
            disabled={revelado}
            placeholder="Digite o chute (opcional)"
            autoComplete="off"
            autoCapitalize="sentences"
            enterKeyHint="done"
            onKeyDown={(e) => e.key === 'Enter' && digitou && setRevelado(true)}
            className="mt-4 h-14 w-full rounded-xl bg-black/30 px-4 text-lg text-white ring-1 ring-white/15 outline-none placeholder:text-zinc-600 focus:ring-2 focus:ring-rose-400 disabled:opacity-60"
          />
        </div>

        {revelado && (
          <div className="mt-5 w-full animate-pop rounded-3xl bg-linear-to-br from-sky-500 to-emerald-600 p-5">
            <div className="text-xs font-bold tracking-[0.18em] uppercase opacity-80">A palavra era</div>
            <div className="mt-1 font-display text-4xl font-extrabold break-words">{partida.palavra}</div>
            {digitou && (
              <div className="mt-3 inline-block rounded-full bg-black/25 px-3 py-1 text-sm font-semibold">
                Chute: “{chute.trim()}” {confere ? '— confere ✓' : '— não confere ✗'}
              </div>
            )}
          </div>
        )}
      </div>
    </Screen>
  );
}

// ---------------------------------------------------------------- modo eliminação: segue o jogo

function JogoContinua({
  partida,
  onProximaRodada,
  eliminadoId,
  eraImpostor,
}: Props & { eliminadoId: number; eraImpostor: boolean }) {
  const nome = nomeDe(partida, eliminadoId);
  const restantes = vivos(partida).length;
  const impostoresVivos = vivos(partida).filter((j) => j.impostor).length;

  return (
    <Screen
      titulo={`Fim da rodada ${partida.rodada}`}
      acoes={
        <Button bloco onClick={onProximaRodada}>
          Próxima rodada
        </Button>
      }
      className="items-center justify-center text-center"
    >
      <div className="animate-pop text-7xl" aria-hidden>
        {eraImpostor ? '🕵️' : '😇'}
      </div>
      <p className="mt-4 text-lg text-zinc-400">{nome} era</p>
      <h1
        className={`animate-pop font-display text-5xl font-extrabold [animation-delay:120ms] ${eraImpostor ? 'text-rose-400' : 'text-sky-300'}`}
      >
        {eraImpostor ? 'IMPOSTOR' : 'INOCENTE'}
      </h1>
      <p className="mt-6 max-w-xs text-zinc-300">
        {eraImpostor
          ? `Errou o chute e está fora — mas ainda há ${impostoresVivos} impostor${impostoresVivos > 1 ? 'es' : ''} entre vocês!`
          : 'Ops! O impostor continua escondido.'}
      </p>
      <p className="mt-2 text-sm text-zinc-500">
        O jogo continua com {restantes} jogadores. A palavra secreta é a mesma.
      </p>
    </Screen>
  );
}

// ---------------------------------------------------------------- fim de jogo

const TEXTO_MOTIVO: Record<Motivo, (nome: string) => string> = {
  'inocente-eliminado': (n) => `${n} era inocente. O impostor enganou todo mundo!`,
  'impostores-maioria': () => 'Sobraram impostores demais — não há mais como vencê-los.',
  'impostor-acertou': (n) => `${n} foi descoberto, mas acertou a palavra secreta!`,
  'impostor-errou': (n) => `${n} foi descoberto e errou a palavra secreta.`,
};

function FimDeJogo({ partida, placar, onJogarNovamente, onConfigurar, onInicio }: Props) {
  const r = partida.resultado;
  if (r?.tipo !== 'fim') return null;
  const venceuImpostor = r.vencedor === 'impostores';
  const impostores = partida.jogadores.filter((j) => j.impostor);
  const vencedores = partida.jogadores.filter((j) => j.impostor === venceuImpostor);
  const pontos = venceuImpostor ? PONTOS_IMPOSTOR : PONTOS_INOCENTE;
  const categoria = categoriaPorId(partida.categoriaId);

  return (
    <Screen
      acoes={
        <>
          <Button bloco onClick={onJogarNovamente}>
            Jogar novamente
          </Button>
          <div className="grid grid-cols-2 gap-2.5">
            <Button variante="secundario" tamanho="md" onClick={onConfigurar}>
              Ajustar partida
            </Button>
            <Button variante="secundario" tamanho="md" onClick={onInicio}>
              Início
            </Button>
          </div>
        </>
      }
    >
      <div
        className={`-mx-5 animate-pop px-5 pt-8 pb-10 text-center ${
          venceuImpostor
            ? 'bg-[radial-gradient(ellipse_at_top,rgb(244_63_94/0.35),transparent_70%)]'
            : 'bg-[radial-gradient(ellipse_at_top,rgb(16_185_129/0.35),transparent_70%)]'
        }`}
      >
        <div className="text-7xl" aria-hidden>
          {venceuImpostor ? '😈' : '🎉'}
        </div>
        <h1
          className={`mt-3 font-display text-[clamp(2.5rem,13vw,4rem)] leading-[0.95] font-extrabold ${
            venceuImpostor ? 'text-rose-400' : 'text-emerald-300'
          }`}
        >
          {venceuImpostor ? (impostores.length > 1 ? 'Impostores vencem!' : 'Impostor vence!') : 'Inocentes vencem!'}
        </h1>
        <p className="mx-auto mt-3 max-w-xs text-zinc-300">{TEXTO_MOTIVO[r.motivo](nomeDe(partida, r.eliminadoId))}</p>
        {r.chute && <p className="mt-1 text-sm text-zinc-500">Chute: “{r.chute}”</p>}
      </div>

      <div className="space-y-3">
        <div className="grid grid-cols-2 gap-3">
          <div className="rounded-2xl bg-white/[0.04] p-4 ring-1 ring-white/10">
            <div className="text-xs font-bold tracking-wide text-zinc-500 uppercase">Palavra</div>
            <div className="mt-1 font-display text-2xl leading-tight font-bold break-words">{partida.palavra}</div>
            <div className="mt-1 text-xs text-zinc-500">
              {categoria?.emoji} {partida.categoriaNome}
            </div>
          </div>
          <div className="rounded-2xl bg-rose-500/10 p-4 ring-1 ring-rose-500/25">
            <div className="text-xs font-bold tracking-wide text-rose-300/70 uppercase">
              Impostor{impostores.length > 1 ? 'es' : ''}
            </div>
            <div className="mt-1 font-display text-2xl leading-tight font-bold break-words">
              {impostores.map((j) => j.nome).join(' e ')}
            </div>
          </div>
        </div>

        <div className="rounded-2xl bg-white/[0.04] p-4 ring-1 ring-white/10">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold tracking-wide text-zinc-500 uppercase">Placar da noite</span>
            <span className="font-display text-lg font-bold tabular-nums">
              <span className="text-rose-400">{placar.impostores}</span>
              <span className="mx-2 text-zinc-600">×</span>
              <span className="text-emerald-300">{placar.inocentes}</span>
            </span>
          </div>
          <p className="mt-2 text-sm text-zinc-400">
            <span className="font-semibold text-zinc-200">+{pontos} pt{pontos > 1 ? 's' : ''}</span> para{' '}
            {vencedores.map((j) => j.nome).join(', ')}
          </p>
        </div>
      </div>
    </Screen>
  );
}
