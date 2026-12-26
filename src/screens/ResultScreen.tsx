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

const TEXTO_MOTIVO: Record<Motivo, (nome: string, varios: boolean) => string> = {
  'inocente-eliminado': (n, varios) =>
    `${n} era inocente. ${varios ? 'Os impostores enganaram' : 'O impostor enganou'} todo mundo!`,
  'impostores-maioria': () => 'Sobraram impostores demais — não há mais como vencê-los.',
  'impostor-acertou': (n) => `O grupo descobriu ${n}, mas o chute acertou a palavra secreta!`,
  'impostor-errou': (n) => `O grupo descobriu ${n}, e o chute errou a palavra secreta.`,
};

function FimDeJogo({ partida, placar, onJogarNovamente, onConfigurar, onInicio }: Props) {
  const r = partida.resultado;
  if (r?.tipo !== 'fim') return null;
  const venceuImpostor = r.vencedor === 'impostores';
  const impostores = partida.jogadores.filter((j) => j.impostor);
  const varios = impostores.length > 1;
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
      <h1 className="sr-only">Fim de jogo</h1>
      <div className="space-y-3 pt-2">
        <section
          className={`relative animate-pop overflow-hidden rounded-3xl bg-linear-to-br p-5 ${
            venceuImpostor ? 'from-fuchsia-600 to-violet-800' : 'from-emerald-600 to-teal-800'
          }`}
        >
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <h2 className="text-xs font-bold tracking-[0.18em] text-white/85 uppercase">Quem ganhou</h2>
              <p className="mt-1 font-display text-4xl leading-none font-extrabold">
                {venceuImpostor ? (varios ? 'Impostores' : 'Impostor') : 'Inocentes'}
              </p>
            </div>
            <span className="text-5xl leading-none" aria-hidden>
              🏆
            </span>
          </div>
          <p className="mt-3 text-sm text-white/90">{TEXTO_MOTIVO[r.motivo](nomeDe(partida, r.eliminadoId), varios)}</p>
          <p className="mt-2 text-sm break-words text-white/90">
            <strong className="text-white">
              +{pontos} pt{pontos > 1 ? 's' : ''}
            </strong>{' '}
            para {vencedores.map((j) => j.nome).join(', ')}
          </p>
        </section>

        <section className="relative animate-pop overflow-hidden rounded-3xl bg-linear-to-br from-rose-600 to-rose-900 p-5 [animation-delay:250ms]">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <h2 className="text-xs font-bold tracking-[0.18em] text-white/85 uppercase">
                {varios ? 'Os impostores eram' : 'O impostor era'}
              </h2>
              {impostores.map((j) => (
                <p
                  key={j.id}
                  className={`mt-1 font-display leading-none font-extrabold break-words ${
                    impostores.some((i) => i.nome.length > 10) ? 'text-2xl' : 'text-4xl'
                  }`}
                >
                  {j.nome}
                </p>
              ))}
            </div>
            <span className="text-5xl leading-none" aria-hidden>
              🕵️
            </span>
          </div>
          {r.chute && <p className="mt-3 text-sm break-words text-white/90">Chute final: “{r.chute}”</p>}
        </section>

        <div className="grid grid-cols-2 gap-3">
          <div className="rounded-2xl bg-white/[0.04] p-3 ring-1 ring-white/10">
            <div className="text-xs font-bold tracking-wide text-zinc-400 uppercase">Palavra</div>
            <div className="mt-1 font-display text-xl leading-tight font-bold break-words">{partida.palavra}</div>
            <div className="mt-1 text-xs text-zinc-400">
              {categoria?.emoji} {partida.categoriaNome}
            </div>
          </div>
          <div className="rounded-2xl bg-white/[0.04] p-3 ring-1 ring-white/10">
            <div className="text-xs font-bold tracking-wide text-zinc-400 uppercase">Placar da noite</div>
            <div className="mt-1 flex justify-between text-sm text-zinc-300">
              Impostores <strong className="text-rose-400 tabular-nums">{placar.impostores}</strong>
            </div>
            <div className="flex justify-between text-sm text-zinc-300">
              Inocentes <strong className="text-emerald-300 tabular-nums">{placar.inocentes}</strong>
            </div>
          </div>
        </div>
      </div>
    </Screen>
  );
}
