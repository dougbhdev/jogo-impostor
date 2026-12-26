import { Button } from './Button';
import { Modal } from './Modal';

const passos = [
  {
    icone: '🤫',
    titulo: 'Revelação secreta',
    texto:
      'Passem o celular de mão em mão. Cada um deixa o dedo na tela para ver seu papel e solta para esconder: os inocentes veem a palavra secreta; o impostor só descobre que é o impostor (e, se ativado, a categoria).',
  },
  {
    icone: '💬',
    titulo: 'Rodada de dicas',
    texto:
      'Começando pelo sorteado, em sentido horário, cada um fala UMA palavra relacionada à palavra secreta. Nada óbvio demais (o impostor descobre), nada vago demais (vira suspeito). Não vale repetir dica nem usar parte da palavra.',
  },
  {
    icone: '⏱️',
    titulo: 'Discussão',
    texto: 'Depois das dicas, o cronômetro corre. Acusem, defendam-se, blefem!',
  },
  {
    icone: '🗳️',
    titulo: 'Votação',
    texto: 'Todos apontam para quem acham que é o impostor. O mais votado é eliminado e seu papel é revelado.',
  },
  {
    icone: '🎯',
    titulo: 'Última chance',
    texto:
      'Se pegaram o impostor, ele ainda pode chutar a palavra secreta. Acertou? Impostor vence. Errou? Vitória dos inocentes. Se eliminarem um inocente, o impostor vence.',
  },
];

export function HowToPlayModal({ aberto, onFechar }: { aberto: boolean; onFechar: () => void }) {
  return (
    <Modal
      aberto={aberto}
      onFechar={onFechar}
      titulo="Como jogar"
      acoes={
        <Button bloco onClick={onFechar}>
          Bora jogar!
        </Button>
      }
    >
      <p className="mb-5 text-zinc-400">3 a 12 pessoas, um celular só. Descubram quem não sabe a palavra.</p>
      <ol className="space-y-4">
        {passos.map((p) => (
          <li key={p.titulo} className="flex gap-4">
            <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-white/5 text-2xl">{p.icone}</span>
            <div>
              <h3 className="font-semibold text-white">{p.titulo}</h3>
              <p className="mt-0.5 text-sm leading-relaxed">{p.texto}</p>
            </div>
          </li>
        ))}
      </ol>
      <div className="mt-6 rounded-2xl bg-white/[0.04] p-4 text-sm ring-1 ring-white/10">
        <strong className="text-white">Pontuação:</strong> impostor vencedor ganha 2 pontos; cada inocente vencedor
        ganha 1.
      </div>
    </Modal>
  );
}
