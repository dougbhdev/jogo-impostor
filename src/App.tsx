import { useEffect, useState } from 'react';
import { Button } from './components/Button';
import { HowToPlayModal } from './components/HowToPlayModal';
import { Modal } from './components/Modal';
import { useGame } from './hooks/useGame';
import { useWakeLock } from './hooks/useWakeLock';
import { HomeScreen } from './screens/HomeScreen';
import { ResultScreen } from './screens/ResultScreen';
import { RevealScreen } from './screens/RevealScreen';
import { RoundScreen } from './screens/RoundScreen';
import { SetupScreen } from './screens/SetupScreen';
import { VoteScreen } from './screens/VoteScreen';

export default function App() {
  const jogo = useGame();
  const { tela, partida } = jogo;
  const [comoJogar, setComoJogar] = useState(false);
  const [confirmarSaida, setConfirmarSaida] = useState(false);
  const emJogo = tela === 'jogo' && !!partida;
  const partidaEmAndamento = !!partida && partida.resultado?.tipo !== 'fim';

  useWakeLock(emJogo);

  // Rola para o topo a cada troca de tela/fase.
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [tela, partida?.fase, partida?.revelacaoIndex, partida?.resultado?.tipo]);

  // Avisos somem sozinhos.
  useEffect(() => {
    if (!jogo.aviso) return;
    const t = window.setTimeout(jogo.fecharAviso, 6000);
    return () => window.clearTimeout(t);
  }, [jogo.aviso, jogo.fecharAviso]);

  const pedirSaida = () => setConfirmarSaida(true);

  let conteudo;
  if (tela === 'setup') {
    conteudo = (
      <SetupScreen
        config={jogo.config}
        nomesSalvos={jogo.nomesSalvos}
        onVoltar={() => jogo.irPara('home')}
        onIniciar={jogo.iniciar}
        onEsquecerNomes={jogo.esquecerNomes}
      />
    );
  } else if (emJogo) {
    switch (partida.fase) {
      case 'revelacao':
        conteudo = (
          <RevealScreen
            key={`${partida.id}-${partida.revelacaoIndex}`}
            partida={partida}
            onAvancar={jogo.avancarRevelacao}
            onSair={pedirSaida}
          />
        );
        break;
      case 'rodada':
        conteudo = (
          <RoundScreen key={`${partida.id}-${partida.rodada}`} partida={partida} onVotar={jogo.irParaVotacao} onSair={pedirSaida} />
        );
        break;
      case 'votacao':
        conteudo = (
          <VoteScreen
            key={`${partida.id}-${partida.rodada}`}
            partida={partida}
            onEliminar={jogo.eliminar}
            onVoltar={jogo.voltarParaDiscussao}
            onSair={pedirSaida}
          />
        );
        break;
      case 'resultado':
        conteudo = (
          <ResultScreen
            key={`${partida.id}-${partida.rodada}-${partida.resultado?.tipo}`}
            partida={partida}
            placar={jogo.placar}
            onChute={jogo.chutar}
            onProximaRodada={jogo.proximaRodada}
            onJogarNovamente={jogo.jogarNovamente}
            onConfigurar={() => {
              jogo.sair();
              jogo.irPara('setup');
            }}
            onInicio={jogo.sair}
          />
        );
        break;
    }
  } else {
    conteudo = (
      <HomeScreen
        placar={jogo.placar}
        palavrasUsadas={jogo.usadas.length}
        partidaEmAndamento={partidaEmAndamento}
        onNovoJogo={() => {
          jogo.descartarPartida();
          jogo.irPara('setup');
        }}
        onContinuar={() => jogo.irPara('jogo')}
        onComoJogar={() => setComoJogar(true)}
        onNovaNoite={jogo.novaNoite}
      />
    );
  }

  return (
    <div className="palco min-h-dvh">
      {conteudo}

      {jogo.aviso && (
        <div className="pointer-events-none fixed inset-x-0 top-[max(env(safe-area-inset-top),0.75rem)] z-40 flex justify-center px-4">
          <button
            type="button"
            onClick={jogo.fecharAviso}
            className="pointer-events-auto max-w-md animate-entrar rounded-2xl bg-amber-300 px-4 py-3 text-left text-sm font-semibold text-zinc-950 shadow-xl"
          >
            {jogo.aviso}
          </button>
        </div>
      )}

      <HowToPlayModal aberto={comoJogar} onFechar={() => setComoJogar(false)} />

      <Modal
        aberto={confirmarSaida}
        onFechar={() => setConfirmarSaida(false)}
        titulo="Pausar a partida?"
        acoes={
          <>
            <Button
              bloco
              variante="secundario"
              onClick={() => {
                setConfirmarSaida(false);
                jogo.sair();
              }}
            >
              Ir para o início
            </Button>
            <Button bloco tamanho="md" onClick={() => setConfirmarSaida(false)}>
              Continuar jogando
            </Button>
          </>
        }
      >
        <p>A partida fica salva — dá para retomar pelo botão “Continuar partida” na tela inicial.</p>
      </Modal>
    </div>
  );
}
