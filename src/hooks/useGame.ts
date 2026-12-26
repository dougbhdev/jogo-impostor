import { useCallback, useEffect, useState } from 'react';
import type { Config, Partida, Placar, Tela } from '../types';
import {
  NOME_GENERICO,
  criarPartida,
  eliminarJogador,
  proximaRodada,
  resolverChute,
  sanearConfig,
  sortearPalavra,
} from '../lib/game';
import { PLACAR_VAZIO, registrarResultado } from '../lib/placar';
import { carregar, remover, salvar } from '../lib/storage';

const MAX_NOMES_SALVOS = 30;

/** Estado central do jogo + persistência no localStorage. */
export function useGame() {
  const [tela, setTela] = useState<Tela>('home');
  const [config, setConfig] = useState<Config>(() => sanearConfig(carregar<Partial<Config> | null>('config', null)));
  const [partida, setPartida] = useState<Partida | null>(() => carregar<Partida | null>('partida', null));
  const [placar, setPlacar] = useState<Placar>(() => ({ ...PLACAR_VAZIO, ...carregar('placar', PLACAR_VAZIO) }));
  const [usadas, setUsadas] = useState<string[]>(() => carregar<string[]>('usadas', []));
  const [nomesSalvos, setNomesSalvos] = useState<string[]>(() => carregar<string[]>('nomes', []));
  const [aviso, setAviso] = useState<string | null>(null);

  useEffect(() => {
    salvar('config', config);
  }, [config]);
  useEffect(() => {
    salvar('placar', placar);
  }, [placar]);
  useEffect(() => {
    salvar('usadas', usadas);
  }, [usadas]);
  useEffect(() => {
    salvar('nomes', nomesSalvos);
  }, [nomesSalvos]);
  useEffect(() => {
    if (partida) salvar('partida', partida);
    else remover('partida');
  }, [partida]);

  const atualizar = useCallback((nova: Partida) => {
    setPartida(nova);
    if (nova.resultado?.tipo === 'fim') setPlacar((pl) => registrarResultado(pl, nova));
  }, []);

  const iniciar = useCallback(
    (cfg: Config) => {
      const sorteio = sortearPalavra(cfg.categorias, usadas);
      setUsadas(sorteio.usadas);
      setConfig(cfg);
      setPartida(criarPartida(cfg, sorteio));
      setNomesSalvos((prev) => {
        const novos = cfg.jogadores.filter((n) => !NOME_GENERICO.test(n));
        const resto = prev.filter((n) => !novos.some((x) => x.toLowerCase() === n.toLowerCase()));
        return [...novos, ...resto].slice(0, MAX_NOMES_SALVOS);
      });
      setAviso(
        sorteio.reciclou
          ? 'Todas as palavras dessas categorias já saíram hoje — o baralho foi embaralhado de novo.'
          : null,
      );
      setTela('jogo');
    },
    [usadas],
  );

  const comPartida = (fn: (p: Partida) => Partida) => () => partida && atualizar(fn(partida));

  return {
    tela,
    config,
    partida,
    placar,
    usadas,
    nomesSalvos,
    aviso,
    fecharAviso: () => setAviso(null),
    irPara: setTela,
    iniciar,
    jogarNovamente: () => iniciar(partida?.config ?? config),
    avancarRevelacao: comPartida((p) =>
      p.revelacaoIndex + 1 >= p.jogadores.length
        ? { ...p, fase: 'rodada' }
        : { ...p, revelacaoIndex: p.revelacaoIndex + 1 },
    ),
    irParaVotacao: comPartida((p) => ({ ...p, fase: 'votacao' })),
    voltarParaDiscussao: comPartida((p) => ({ ...p, fase: 'rodada', emDiscussao: true })),
    eliminar: (id: number) => partida && atualizar(eliminarJogador(partida, id)),
    chutar: (acertou: boolean, chute?: string) => partida && atualizar(resolverChute(partida, acertou, chute)),
    proximaRodada: comPartida(proximaRodada),
    /** Sai para a home. Partidas terminadas são descartadas; as em andamento ficam para "Continuar". */
    sair: () => {
      if (partida?.resultado?.tipo === 'fim') setPartida(null);
      setTela('home');
    },
    descartarPartida: () => setPartida(null),
    esquecerNomes: () => setNomesSalvos([]),
    novaNoite: () => {
      setPlacar(PLACAR_VAZIO);
      setUsadas([]);
    },
  };
}

export type Jogo = ReturnType<typeof useGame>;
