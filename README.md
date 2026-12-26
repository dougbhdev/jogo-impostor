# Impostor 🕵️

Jogo de dedução social de palavras para 3 a 12 pessoas, no modo *pass-and-play* (um celular passando de mão em mão).
PWA mobile-first em **React 19 + TypeScript + Tailwind CSS v4 + Vite**.

## Rodar

```bash
npm install
npm run dev        # http://localhost:5173 (com --host, acessível pelo celular na mesma rede)
npm run build      # gera dist/ (estático, pode hospedar em qualquer lugar)
npm run preview    # serve o build
```

> Instalação como app e modo offline (service worker) e "tela sempre acesa" exigem HTTPS ou `localhost`.

## Publicar (HTTPS)

**GitHub Pages (configurado):** cada `git push` na branch `main` roda
[`.github/workflows/deploy.yml`](.github/workflows/deploy.yml), que faz o build e publica `dist/`.
Acompanhe em *Actions* no GitHub. Endereço: `https://<usuario>.github.io/jogo-impostor/`.

**Netlify (alternativa):** conecte o repositório em app.netlify.com — o [`netlify.toml`](netlify.toml)
já define build e pasta. Ou arraste a pasta `dist/` em app.netlify.com/drop.

### Instalar no iPhone

1. Abra o endereço HTTPS no **Safari**.
2. Toque em **Compartilhar** → **Adicionar à Tela de Início**.
3. Abra pelo ícone: tela cheia, funciona offline e mantém a tela acesa durante a partida.

O mesmo vale para Android (Chrome → menu → *Instalar app*).

## Estrutura

```
src/
├── data/palavras.json        # banco: 10 categorias × 25 palavras (pt-BR)
├── types.ts                  # Config, Partida, Jogador, Resultado, Placar
├── lib/
│   ├── game.ts               # regras puras: sorteio, eliminação, chute final, modo eliminação
│   ├── placar.ts             # pontuação e histórico da noite
│   ├── palavras.ts           # acesso às categorias
│   ├── random.ts             # sorteio com crypto.getRandomValues
│   ├── storage.ts            # localStorage com prefixo e tolerância a erro
│   └── feedback.ts           # vibração e bipe (Web Audio)
├── hooks/
│   ├── useGame.ts            # estado central + persistência
│   ├── useCountdown.ts       # cronômetro pausável baseado em relógio
│   └── useWakeLock.ts        # mantém a tela acesa durante a partida
├── components/               # Button, Screen, Modal, Toggle/Segmentado, HowToPlayModal
├── screens/                  # Home → Setup → Reveal → Round → Vote → Result
├── App.tsx                   # roteamento por tela/fase
└── main.tsx                  # bootstrap + registro do service worker
public/                       # manifest, ícone, sw.js
```

## Regras implementadas

- **Impostores:** 1 (3–5 jogadores) ou até 2 (6+). Eles não sabem quem é o outro.
- **Revelação:** "Passe o celular para X" → a carta só mostra o papel **enquanto o dedo segura a tela**, em qualquer ponto.
- **Dicas:** jogador inicial sorteado, ordem em sentido horário (ordem de cadastro), 1–3 rodadas ou livre.
- **Discussão:** cronômetro de 1/2/3/5 min ou sem limite, com pausa e +30s; bipe e vibração ao acabar.
- **Votação aberta:** todos apontam, um toque em quem recebeu mais votos e outro para eliminar; em empate, volta à discussão.
- **Desfecho:**
  - Inocente eliminado → impostor vence (*Rodada única*, padrão).
  - Impostor eliminado → **chute final**: o grupo valida (há conferência automática ignorando acentos).
  - *Modo eliminação*: se errarem, o jogo segue; impostores vencem quando empatam em número com os inocentes.
- **Pontos:** impostor vencedor +2, inocente vencedor +1.
- **Persistência (localStorage):** configuração, nomes salvos, placar/histórico, palavras já sorteadas
  (não repetem até "Nova noite") e a partida em andamento (dá para retomar após recarregar).
