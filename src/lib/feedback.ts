// Feedback tátil e sonoro, com contornos para as restrições do Safari no iPhone:
// - iOS não tem navigator.vibrate → usamos o "tique" háptico nativo do <input type="checkbox" switch>
//   (Safari 18+), que só dispara dentro de um gesto do usuário (toque).
// - iOS só toca Web Audio depois que o AudioContext é criado/retomado num toque → `liberarAudio`
//   é chamado em todo toque (listener global em main.tsx), assim o bipe do cronômetro funciona
//   mesmo disparando sozinho. Obs.: no iPhone o som respeita a chave de modo silencioso.

const temVibracao = typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function';

let chaveHaptica: HTMLLabelElement | null = null;

function tiqueHapticoIOS(): void {
  if (!chaveHaptica) {
    const label = document.createElement('label');
    label.ariaHidden = 'true';
    label.style.display = 'none';
    const input = document.createElement('input');
    input.type = 'checkbox';
    input.setAttribute('switch', '');
    input.tabIndex = -1;
    label.appendChild(input);
    document.head.appendChild(label);
    chaveHaptica = label;
  }
  chaveHaptica.click();
}

/**
 * Vibra o aparelho. No Android usa o padrão completo; no iPhone dá um tique háptico único
 * (só funciona se chamado durante um toque — fora disso é ignorado sem erro).
 */
export function vibrar(padrao: number | number[]): void {
  try {
    if (temVibracao) navigator.vibrate(padrao);
    else tiqueHapticoIOS();
  } catch {
    /* sem suporte */
  }
}

/** Indica se o aparelho consegue vibrar sem um toque (para decidir se mostramos alerta visual). */
export const vibraSozinho = temVibracao;

let audio: AudioContext | null = null;

/** Cria/retoma o AudioContext. Deve ser chamado a partir de um toque do usuário. */
export function liberarAudio(): void {
  try {
    if (!audio) {
      audio = new AudioContext();
      // Toca um buffer mudo: é o que "destrava" o áudio no iOS.
      const fonte = audio.createBufferSource();
      fonte.buffer = audio.createBuffer(1, 1, 22050);
      fonte.connect(audio.destination);
      fonte.start(0);
    }
    if (audio.state !== 'running') void audio.resume();
  } catch {
    /* sem áudio */
  }
}

/** Bipe curto via Web Audio (sem arquivos de som). */
export function bipe(vezes = 3): void {
  try {
    audio ??= new AudioContext();
    const ctx = audio;
    if (ctx.state !== 'running') void ctx.resume();
    for (let i = 0; i < vezes; i++) {
      const t = ctx.currentTime + 0.05 + i * 0.28;
      const osc = ctx.createOscillator();
      const ganho = ctx.createGain();
      osc.type = 'square';
      osc.frequency.value = 880;
      ganho.gain.setValueAtTime(0.0001, t);
      ganho.gain.exponentialRampToValueAtTime(0.25, t + 0.02);
      ganho.gain.exponentialRampToValueAtTime(0.0001, t + 0.2);
      osc.connect(ganho).connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.22);
    }
  } catch {
    /* sem áudio */
  }
}
