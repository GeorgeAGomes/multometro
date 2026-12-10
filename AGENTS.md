# Guia para IAs e colaboradores

Este arquivo é lido por Claude, Cursor, Copilot e outras IAs antes de trabalhar no repositório. Pessoas também devem ler.

## Antes de qualquer tarefa

1. Leia a [proposta](PROPOSTA.md): o que é o Challenge Club, glossário, regras de negócio e modelo de dados. A regra mais importante: **cada grupo tem um desafio só**.
2. Abra o [roadmap](docs/ROADMAP.md) e pegue a primeira tarefa não marcada, a menos que tenham pedido outra. Uma tarefa por PR; marque `[x]` no mesmo PR.
3. Para qualquer tela, leia a [proposta de layout](docs/LAYOUT.md) e o [design system](docs/DESIGN_SYSTEM.md).
4. Se a tarefa depende de uma decisão listada em "Perguntas em aberto" na proposta, use o padrão sugerido e diga isso no PR.

## Onde fica cada coisa

| Pasta | Conteúdo |
| --- | --- |
| `mobile/` | App em React Native, Expo e TypeScript. Todo trabalho novo vai aqui. O `App.tsx` atual é um protótipo e pode ser substituído. |
| `mobile/src/theme/tokens.ts` | Cores, tipografia, espaços, cantos. Única fonte de valores visuais. |
| `Multometro/` | App iOS antigo em Swift. Descontinuado, fica só como referência de ideias. Não alterar. |
| `firestore.rules`, `storage.rules` | Regras do Firebase. Toda coleção nova precisa de regra e de teste. |
| `functions/` | Cloud Functions (criada na etapa 1 do roadmap): convites, fechamentos, estatísticas e QR. |
| `docs/` | Roadmap, layout e design system. |
| `docs/screens/` | Telas de referência em PNG e HTML, numeradas como no roadmap. |

## Regras

- Interface em português do Brasil, código em inglês. Use os termos do glossário (grupo/`group`, desafio/`challenge`, registro/`entry`).
- Não use hex, tamanho de fonte ou espaçamento solto em telas. Importe de `theme`.
- Reutilize os componentes listados no design system. Componente novo entra em `mobile/src/components/` e ganha uma linha no design system no mesmo commit.
- Toda tela trata carregando, vazio e erro, e segue as regras de acessibilidade do design system.
- Horários de registro vêm do servidor (`serverTimestamp`), nunca do relógio do aparelho.
- Não há compatibilidade a manter com o app iOS antigo nem com o protótipo em `mobile/App.tsx`. Pode refazer, desde que siga a proposta e o design system.
- Por enquanto só existe o tema claro, mas o escuro vem depois: use `useTheme()` e os tokens semânticos, nunca a paleta direto.
- A referência visual de cada tela está em `docs/screens/`: um PNG por tela para olhar (ex.: `docs/screens/08-visao-geral-academia.png`) e um HTML com os valores exatos de cor, tamanho e espaçamento. `docs/screens/index.html` mostra todas. Se a tela e os documentos divergirem, os documentos valem.
- Não commitar `.env`, `GoogleService-Info.plist` ou outras credenciais.

## Como validar

Na pasta `mobile`:

```
pnpm install
pnpm typecheck
pnpm start      # i para iOS, a para Android
```

Antes de abrir PR, confira a tela no iPhone SE e em um Android médio, com fonte grande.
