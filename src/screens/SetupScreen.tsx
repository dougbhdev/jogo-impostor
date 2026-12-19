import { useMemo, useRef, useState } from 'react';
import { Button } from '../components/Button';
import { Secao, Segmentado, Toggle } from '../components/Controles';
import { Screen } from '../components/Screen';
import { MAX_JOGADORES, MIN_JOGADORES, NOME_GENERICO, maxImpostores, nomeGenerico } from '../lib/game';
import { CATEGORIAS, TODAS_CATEGORIAS } from '../lib/palavras';
import type { Config, ModoJogo } from '../types';

interface Props {
  config: Config;
  nomesSalvos: string[];
  onVoltar: () => void;
  onIniciar: (config: Config) => void;
  onEsquecerNomes: () => void;
}

interface Linha {
  chave: number;
  nome: string;
}

const CRONOMETROS = [
  { valor: 60, rotulo: '1 min' },
  { valor: 120, rotulo: '2 min' },
  { valor: 180, rotulo: '3 min' },
  { valor: 300, rotulo: '5 min' },
  { valor: 0, rotulo: 'Sem limite' },
];

const RODADAS = [
  { valor: 1, rotulo: '1' },
  { valor: 2, rotulo: '2' },
  { valor: 3, rotulo: '3' },
  { valor: 0, rotulo: 'Livre' },
];

const MODOS: { valor: ModoJogo; titulo: string; texto: string }[] = [
  { valor: 'unica', titulo: 'Rodada única', texto: 'Uma votação decide a partida.' },
  { valor: 'continua', titulo: 'Eliminação', texto: 'Se errarem, o jogo segue até sobrar quase ninguém.' },
];

export function SetupScreen({ config, nomesSalvos, onVoltar, onIniciar, onEsquecerNomes }: Props) {
  const proxChave = useRef(config.jogadores.length);
  const [linhas, setLinhas] = useState<Linha[]>(() =>
    config.jogadores.map((nome, chave) => ({ chave, nome: NOME_GENERICO.test(nome) ? '' : nome })),
  );
  const [numImpostores, setNumImpostores] = useState(config.numImpostores);
  const [categorias, setCategorias] = useState<string[]>(config.categorias);
  const [dicaCategoria, setDicaCategoria] = useState(config.dicaCategoria);
  const [cronometro, setCronometro] = useState(config.cronometro);
  const [rodadasDicas, setRodadasDicas] = useState(config.rodadasDicas);
  const [modo, setModo] = useState<ModoJogo>(config.modo);
  const [tentouIniciar, setTentouIniciar] = useState(false);

  const n = linhas.length;
  const limiteImpostores = maxImpostores(n);
  const impostoresEfetivos = Math.min(numImpostores, limiteImpostores);
  const todas = categorias.length === TODAS_CATEGORIAS.length;

  const nomesFinais = linhas.map((l, i) => l.nome.trim() || nomeGenerico(i));
  const repetidos = useMemo(() => {
    const vistos = new Map<string, number>();
    nomesFinais.forEach((nm) => vistos.set(nm.toLowerCase(), (vistos.get(nm.toLowerCase()) ?? 0) + 1));
    return new Set([...vistos].filter(([, c]) => c > 1).map(([k]) => k));
  }, [nomesFinais]);

  const erros: string[] = [];
  if (n < MIN_JOGADORES) erros.push(`Mínimo de ${MIN_JOGADORES} jogadores.`);
  if (repetidos.size) erros.push('Há nomes repetidos.');
  if (!categorias.length) erros.push('Escolha pelo menos uma categoria.');

  const atuais = new Set(linhas.map((l) => l.nome.trim().toLowerCase()));
  const sugestoes = nomesSalvos.filter((nm) => !atuais.has(nm.toLowerCase()));

  const adicionar = (nome = '') => {
    if (n >= MAX_JOGADORES) return;
    setLinhas((ls) => [...ls, { chave: proxChave.current++, nome }]);
  };
  const remover = (chave: number) => {
    if (n <= MIN_JOGADORES) return;
    setLinhas((ls) => ls.filter((l) => l.chave !== chave));
  };
  const renomear = (chave: number, nome: string) =>
    setLinhas((ls) => ls.map((l) => (l.chave === chave ? { ...l, nome } : l)));
  const usarSugestao = (nome: string) => {
    const vazia = linhas.find((l) => !l.nome.trim());
    if (vazia) renomear(vazia.chave, nome);
    else adicionar(nome);
  };
  const alternarCategoria = (id: string) =>
    setCategorias((cs) => (cs.includes(id) ? cs.filter((c) => c !== id) : [...cs, id]));

  const iniciar = () => {
    setTentouIniciar(true);
    if (erros.length) return;
    onIniciar({
      jogadores: nomesFinais,
      numImpostores: impostoresEfetivos,
      categorias,
      dicaCategoria,
      cronometro,
      rodadasDicas,
      modo,
    });
  };

  return (
    <Screen
      titulo="Nova partida"
      onVoltar={onVoltar}
      acoes={
        <>
          {tentouIniciar && erros.length > 0 && (
            <p role="alert" className="text-center text-sm font-medium text-rose-300">
              {erros.join(' ')}
            </p>
          )}
          <Button bloco onClick={iniciar}>
            Sortear papéis · {n} jogadores
          </Button>
        </>
      }
    >
      <div className="space-y-8 pt-2 pb-4">
        <Secao
          titulo={`Jogadores (${n}/${MAX_JOGADORES})`}
          extra={
            <button
              type="button"
              onClick={() => setLinhas((ls) => ls.map((l) => ({ ...l, nome: '' })))}
              className="text-xs font-semibold text-sky-300 hover:text-sky-200"
            >
              Usar “Jogador 1, 2…”
            </button>
          }
        >
          <p className="-mt-1 text-sm text-zinc-500">Cadastre na ordem em que estão sentados (sentido horário).</p>
          <ul className="space-y-2">
            {linhas.map((l, i) => {
              const repetido = repetidos.has(nomesFinais[i].toLowerCase());
              return (
                <li key={l.chave} className="flex items-center gap-2">
                  <span className="w-6 text-center text-sm font-bold text-zinc-600 tabular-nums">{i + 1}</span>
                  <input
                    value={l.nome}
                    onChange={(e) => renomear(l.chave, e.target.value)}
                    placeholder={nomeGenerico(i)}
                    maxLength={18}
                    autoComplete="off"
                    enterKeyHint="next"
                    aria-label={`Nome do jogador ${i + 1}`}
                    aria-invalid={repetido}
                    className={`h-12 min-w-0 flex-1 rounded-xl bg-white/[0.05] px-4 text-base text-white ring-1 outline-none placeholder:text-zinc-600 focus:bg-white/[0.08] focus:ring-2 focus:ring-sky-400 ${
                      repetido ? 'ring-rose-500' : 'ring-white/10'
                    }`}
                  />
                  <button
                    type="button"
                    onClick={() => remover(l.chave)}
                    disabled={n <= MIN_JOGADORES}
                    aria-label={`Remover jogador ${i + 1}`}
                    className="grid size-12 shrink-0 place-items-center rounded-xl text-xl text-zinc-500 transition hover:bg-rose-500/10 hover:text-rose-300 disabled:opacity-20"
                  >
                    ×
                  </button>
                </li>
              );
            })}
          </ul>
          <Button
            bloco
            variante="secundario"
            tamanho="md"
            onClick={() => adicionar()}
            disabled={n >= MAX_JOGADORES}
          >
            + Adicionar jogador
          </Button>

          {sugestoes.length > 0 && (
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs text-zinc-500">Nomes salvos — toque para adicionar</span>
                <button type="button" onClick={onEsquecerNomes} className="text-xs text-zinc-600 hover:text-zinc-400">
                  limpar
                </button>
              </div>
              <div className="sem-barra -mx-5 flex gap-2 overflow-x-auto px-5">
                {sugestoes.map((nm) => (
                  <button
                    key={nm}
                    type="button"
                    onClick={() => usarSugestao(nm)}
                    disabled={n >= MAX_JOGADORES && !linhas.some((l) => !l.nome.trim())}
                    className="h-10 shrink-0 rounded-full bg-white/[0.06] px-4 text-sm font-medium text-zinc-200 ring-1 ring-white/10 hover:bg-white/10 disabled:opacity-30"
                  >
                    + {nm}
                  </button>
                ))}
              </div>
            </div>
          )}
        </Secao>

        <Secao titulo="Impostores">
          <Segmentado
            rotulo="Número de impostores"
            valor={impostoresEfetivos}
            onChange={setNumImpostores}
            opcoes={[
              { valor: 1, rotulo: '1 impostor' },
              { valor: 2, rotulo: '2 impostores', desabilitado: limiteImpostores < 2 },
            ]}
          />
          {limiteImpostores < 2 && <p className="text-sm text-zinc-500">2 impostores a partir de 6 jogadores.</p>}
        </Secao>

        <Secao
          titulo="Categorias"
          extra={
            <button
              type="button"
              onClick={() => setCategorias(todas ? [] : TODAS_CATEGORIAS)}
              className="text-xs font-semibold text-sky-300 hover:text-sky-200"
            >
              {todas ? 'Limpar' : 'Todas'}
            </button>
          }
        >
          <div className="grid grid-cols-2 gap-2">
            {CATEGORIAS.map((c) => {
              const sel = categorias.includes(c.id);
              return (
                <button
                  key={c.id}
                  type="button"
                  aria-pressed={sel}
                  onClick={() => alternarCategoria(c.id)}
                  className={`flex min-h-14 items-center gap-2.5 rounded-xl px-3 py-2 text-left text-sm font-semibold leading-tight transition active:scale-[0.97] ${
                    sel
                      ? 'bg-sky-400/15 text-white ring-2 ring-sky-400'
                      : 'bg-white/[0.04] text-zinc-400 ring-1 ring-white/10 hover:bg-white/[0.07]'
                  }`}
                >
                  <span className="text-xl" aria-hidden>
                    {c.emoji}
                  </span>
                  {c.nome}
                </button>
              );
            })}
          </div>
        </Secao>

        <Secao titulo="Regras da casa">
          <Toggle
            ativo={dicaCategoria}
            onChange={setDicaCategoria}
            rotulo="Categoria como dica para o impostor"
            descricao="O impostor vê, por exemplo, “Lugares”. Deixa o jogo mais equilibrado."
          />
        </Secao>

        <Secao titulo="Cronômetro de discussão">
          <Segmentado rotulo="Tempo de discussão" valor={cronometro} onChange={setCronometro} opcoes={CRONOMETROS} />
        </Secao>

        <Secao titulo="Rodadas de dicas antes da discussão">
          <Segmentado rotulo="Rodadas de dicas" valor={rodadasDicas} onChange={setRodadasDicas} opcoes={RODADAS} />
        </Secao>

        <Secao titulo="Modo de jogo">
          <div className="grid gap-2">
            {MODOS.map((m) => {
              const sel = modo === m.valor;
              return (
                <button
                  key={m.valor}
                  type="button"
                  role="radio"
                  aria-checked={sel}
                  onClick={() => setModo(m.valor)}
                  className={`flex items-center gap-4 rounded-2xl p-4 text-left transition ${
                    sel ? 'bg-white/[0.08] ring-2 ring-white' : 'bg-white/[0.04] ring-1 ring-white/10 hover:bg-white/[0.07]'
                  }`}
                >
                  <span
                    className={`grid size-6 shrink-0 place-items-center rounded-full ring-2 ${sel ? 'ring-white' : 'ring-zinc-600'}`}
                  >
                    {sel && <span className="size-3 rounded-full bg-white" />}
                  </span>
                  <span>
                    <span className="block font-semibold text-white">
                      {m.titulo}
                      {m.valor === 'unica' && <span className="ml-2 text-xs font-medium text-zinc-500">padrão</span>}
                    </span>
                    <span className="block text-sm text-zinc-400">{m.texto}</span>
                  </span>
                </button>
              );
            })}
          </div>
        </Secao>
      </div>
    </Screen>
  );
}
