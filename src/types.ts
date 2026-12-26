export interface Categoria {
  id: string;
  nome: string;
  emoji: string;
  palavras: string[];
}

/** `unica`: uma votação decide a partida. `continua`: se errarem, o jogo segue com eliminações. */
export type ModoJogo = 'unica' | 'continua';

export type Time = 'impostores' | 'inocentes';

export interface Config {
  jogadores: string[];
  numImpostores: number;
  categorias: string[];
  dicaCategoria: boolean;
  /** Segundos de discussão; 0 = sem limite. */
  cronometro: number;
  /** Rodadas de dicas sugeridas antes da discussão; 0 = livre. */
  rodadasDicas: number;
  modo: ModoJogo;
}

export interface Jogador {
  id: number;
  nome: string;
  impostor: boolean;
  eliminado: boolean;
}

export type Fase = 'revelacao' | 'rodada' | 'votacao' | 'resultado';

export type Motivo =
  | 'inocente-eliminado'
  | 'impostores-maioria'
  | 'impostor-acertou'
  | 'impostor-errou';

export type Resultado =
  /** Impostor descoberto: aguardando o chute final. */
  | { tipo: 'chute'; eliminadoId: number }
  /** Modo eliminação: alguém saiu, mas o jogo segue. */
  | { tipo: 'continua'; eliminadoId: number; eraImpostor: boolean }
  | {
      tipo: 'fim';
      eliminadoId: number;
      eraImpostor: boolean;
      vencedor: Time;
      motivo: Motivo;
      chute?: string;
    };

export interface Partida {
  id: string;
  palavra: string;
  categoriaId: string;
  categoriaNome: string;
  jogadores: Jogador[];
  config: Config;
  fase: Fase;
  revelacaoIndex: number;
  inicianteId: number;
  /** Número da votação atual (relevante no modo eliminação). */
  rodada: number;
  resultado: Resultado | null;
  /** true ao voltar da votação: reabre a rodada direto na discussão, sem repetir as dicas. */
  emDiscussao?: boolean;
}

export interface RegistroPartida {
  id: string;
  data: number;
  palavra: string;
  categoria: string;
  impostores: string[];
  vencedor: Time;
  motivo: Motivo;
}

export interface Placar {
  impostores: number;
  inocentes: number;
  pontos: Record<string, number>;
  historico: RegistroPartida[];
}

export type Tela = 'home' | 'setup' | 'jogo';
