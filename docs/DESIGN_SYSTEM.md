# Design system do Challenge Club

Fonte de verdade visual do app React Native. Quem for criar ou alterar uma tela, pessoa ou IA, segue este documento. Os valores em código ficam em [`mobile/src/theme/tokens.ts`](../mobile/src/theme/tokens.ts); se este documento e o arquivo divergirem, o arquivo vale e o documento deve ser corrigido.

A identidade usa o rosa como cor principal, um tom de ameixa escuro como superfície da marca, fundo claro levemente rosado e cantos bem arredondados. As telas em [`docs/screens/`](screens/index.html) mostram cada componente em uso, e `screens/00-design-system.png` resume cores, tipografia e componentes.

## Personalidade

- **Turma, não empresa.** O tom é de grupo de amigos combinando uma brincadeira, nunca de sistema de RH controlando ponto.
- **Leve e direto.** Frases curtas, sem jargão, sem exclamações em excesso.
- **Justo.** Números e históricos sempre visíveis. O visual não pode esconder ou dramatizar um registro.

## Cores

Rosa é a cor principal, o mesmo tom do Speed Lens (`#ff5fa2`). Por enquanto só o tema claro está definido. As [telas desenhadas](screens/) usam exatamente estes valores.

### Paleta base

| Token | Hex | Uso |
| --- | --- | --- |
| `pink` | `#ff5fa2` | Cor da marca. Fundo do botão principal, acentos, título sobre `plum`. Nunca texto branco sobre ele (2,8:1). |
| `pinkDeep` | `#b3135f` | Rosa para texto e ícones sobre fundo claro: links, item selecionado. |
| `pinkSoft` | `#ffe4ef` | Fundo de destaque: avatar sem foto, resumo do desafio, chip rosa. |
| `plum` | `#2a1420` | Superfície escura da marca: herói, faixa do combinado, resultado, segmento selecionado. |
| `scanner` | `#140a10` | Fundo da câmera de convite. |
| `onPlumMuted` | `#f3e3ea` | Texto de apoio sobre `plum`. |
| `bg` | `#faf6f7` | Fundo das telas. |
| `surface` | `#ffffff` | Cartões, linhas de lista, sheets. |
| `field` | `#fdfbfc` | Fundo de campos de texto. |
| `sunken` | `#f2ecee` | Trilho de controles segmentados, barras de progresso, chip neutro. |
| `line` | `#e8dfe3` | Bordas e divisórias. Só decorativo. |
| `ink` | `#22161c` | Texto principal e texto sobre `pink`. |
| `muted` | `#665a60` | Texto secundário. |
| `green` / `greenSoft` | `#1f6b45` / `#e2f3e8` | Status positivo (no horário). |
| `red` / `redSoft` | `#a3281f` / `#fbe4e1` | Erro e status negativo (atrasado, perdedor). |
| `amber` / `amberSoft` | `#7a4a00` / `#fdf0d8` | Atenção (contestado, fechando em breve). |

### Tokens semânticos

Componentes usam tokens semânticos, nunca a paleta base nem hex direto.

| Token semântico | Valor | Exemplo |
| --- | --- | --- |
| `bg.screen` | bg | Fundo de toda tela. |
| `bg.surface` | surface | Card, sheet, linha de lista. |
| `bg.field` | field | TextField. |
| `bg.sunken` | sunken | SegmentedControl, progresso. |
| `bg.brand` | plum | HeroCard, StakesBanner, ResultHero, segmento selecionado. |
| `bg.accent` | pink | Button primary. |
| `bg.highlight` | pinkSoft | Resumo, avatar, chip rosa. |
| `bg.scrim` | plum translúcido | Fundo atrás de uma sheet. |
| `bg.scanner` | scanner | Cabeçalho e fundo da câmera de convite. |
| `text.onScanner` | surface | Texto e ícones na câmera de convite. |
| `text.primary` | ink | |
| `text.secondary` | muted | |
| `text.onBrand` | pink | Título sobre plum. |
| `text.onBrandMuted` | onPlumMuted | Texto de apoio sobre plum. |
| `text.onAccent` | ink | Texto do botão primário. |
| `text.link` | pinkDeep | Links, botões de texto. |
| `text.danger` | red | Mensagens de erro. |
| `border.default` | line | |
| `border.selected` | pinkDeep | Cartão de preset ou membro selecionado (2 px). |
| `status.positive` | green sobre greenSoft | No horário. |
| `status.negative` | red sobre redSoft | Atrasado, perdedor. |
| `status.warning` | amber sobre amberSoft | Contestado, fechando em breve. |
| `status.neutral` | muted sobre sunken | Sem registro, folga, removido. |
| `status.brand` | pinkDeep sobre pinkSoft | Validado por {nome}, período. |

### Contraste

Todos os pares de texto passam WCAG AA (4,5:1):

| Par | Contraste |
| --- | --- |
| ink sobre bg | 16,3 |
| muted sobre bg | 6,1 |
| muted sobre surface | 6,6 |
| muted sobre sunken | 5,6 |
| ink sobre pink | 6,2 |
| pink sobre plum | 6,1 |
| onPlumMuted sobre plum | 13,9 |
| pinkDeep sobre surface | 6,6 |
| pinkDeep sobre pinkSoft | 5,5 |
| green sobre greenSoft | 5,6 |
| red sobre redSoft | 6,0 |
| amber sobre amberSoft | 6,6 |

Branco sobre `pink` tem 2,8:1 e não pode ser usado em texto. `line` sobre `surface` serve só para bordas: campos sempre têm rótulo visível. Cor nunca é a única pista: todo StatusChip tem texto.

### Modo escuro

Está nos planos, mas por enquanto só o tema claro está definido. Como os componentes usam só tokens semânticos, o tema escuro será um segundo mapa de valores para os mesmos nomes, definido depois a partir do rosa.

## Tipografia

Fonte do sistema (SF Pro no iOS, Roboto no Android). Peso forte e espaçamento negativo nos títulos são a assinatura visual.

| Token | Tamanho / altura | Peso | Espaçamento | Uso |
| --- | --- | --- | --- | --- |
| `display` | 36 / 39 | 800 | -1,2 | Título do HeroCard e do ResultHero. |
| `title1` | 34 / 38 | 800 | -1,2 | Título de tela ("Novembro encerrado", "Entrar"). |
| `title2` | 24 / 28 | 800 | -0,9 | Marca, título de desafio. |
| `title3` | 19 / 24 | 800 | -0,3 | Título de cartão e de EmptyState. |
| `headline` | 16 / 22 | 700 | 0 | Nome em lista, rótulo de botão (800). |
| `button` | 16 / 22 | 800 | 0 | Rótulos de botão. |
| `body` | 16 / 22 | 400 | 0 | Texto de campo e de parágrafo. |
| `callout` | 15 / 21 | 400 | 0 | Texto de apoio em cartões. |
| `label` | 14 / 20 | 700 | 0 | Rótulo de campo, cabeçalho de seção. |
| `footnote` | 13 / 18 | 400 | 0 | Papel do membro, data, metadado. |
| `inviteCode` | 30 / 36 | 800 | 2 | Código de convite em fonte monoespaçada. |
| `count` | 28 / 32 | 800 | -0,8 | Número de ocorrências no ranking. Usar `fontVariant: ['tabular-nums']`. |

Regras:

- Respeitar o tamanho de fonte do sistema (`allowFontScaling` ligado). Layouts não podem quebrar em tamanhos grandes: linhas viram duas linhas, nunca cortam texto.
- Números de contagem e horários sempre com algarismos tabulares.

## Espaçamento

Escala de 4 em 4.

| Token | Valor |
| --- | --- |
| `xxs` | 4 |
| `xs` | 8 |
| `sm` | 12 |
| `md` | 16 |
| `lg` | 20 |
| `xl` | 24 |
| `xxl` | 32 |

- Margem lateral da tela: `lg` (20).
- Espaço entre blocos da tela: `lg` (hoje 18 no código; arredondar para 20).
- Padding interno de cartão: `md` (16); HeroCard usa `xl` (24).
- Espaço entre campos de um formulário: `md`.
- Largura máxima do conteúdo: 500, centralizado (tablets e web).

## Cantos

| Token | Valor | Uso |
| --- | --- | --- |
| `sm` | 12 | Botão, campo, ícone de grupo, chip grande. |
| `md` | 16 | Linha de lista, controle segmentado. |
| `lg` | 24 | Cartão, sheet, EmptyState, HeroCard. |
| `pill` | 999 | StatusChip, avatar. |

Os valores atuais (10, 11, 14, 22, 26) devem ser trocados pelo token mais próximo.

## Elevação

O app é plano. Separação vem da diferença entre `bg` e `surface` mais a borda `line`. Sombra só em elementos flutuantes: botão fixo de rodapé e sheets.

```ts
floating: { shadowColor: '#202720', shadowOpacity: 0.08, shadowRadius: 16, shadowOffset: { width: 0, height: 4 }, elevation: 4 }
```

## Ícones

`@expo/vector-icons` com o conjunto **Ionicons**, que tem versões próximas do padrão de cada sistema. Tamanho 20 em linhas e botões, 22 na navegação. Cor `pinkDeep` (ativo) ou `muted`. Ícone sozinho precisa de `accessibilityLabel`.

## Movimento

- Duração padrão de 200 ms. Em sheets, só o painel se desloca. O fundo fica fixo e muda de opacidade em 160 ms.
- Registro confirmado: o botão vira o estado concluído com um check e vibração leve (`Haptics.notificationAsync(Success)`).
- Respeitar "reduzir movimento" do sistema: sem animações de escala ou deslocamento, só troca de opacidade.

## Componentes

Cada componente fica em `mobile/src/components/NomeDoComponente.tsx`, recebe só props com tipos e usa só tokens. Os componentes base implementados podem ser conferidos em `/_catalogo`, acessível pela tela inicial durante o desenvolvimento.

### Ações

| Componente | Variações | Regras |
| --- | --- | --- |
| **Button** | `primary` (pink, texto ink), `secondary` (surface com borda line, texto pinkDeep), `danger` (redSoft, texto red), `link` (sem fundo, texto pinkDeep) | Altura mínima 48. Raio `sm`. Rótulo `button`. Aceita ícone opcional à esquerda. Estado `loading` troca o rótulo por spinner e mantém a largura. Pressionado: opacidade 0,75. Um único `primary` por tela. |
| **RecordButton** | `ready`, `done`, `disabled`, `qr` | Button primary de 56 dentro do TodayCard, no topo da Visão geral. O rótulo vem do desafio ("Fazer check-in", "Registrar um atraso", "Bater ponto", "Escanear QR"). Em `done` mostra o horário registrado. |
| **IconButton** | `default`, `onScanner` | Área de toque 44×44, ícone 20. |

### Entrada

| Componente | Regras |
| --- | --- |
| **TextField** | Rótulo `label` acima, campo `bg.field`, borda `line`, raio `sm`, altura 48, texto `body`. Erro: borda e mensagem `red` abaixo. Sempre com `accessibilityLabel`. |
| **PasswordField** | TextField com botão de mostrar/ocultar. Trocar o olho desenhado com Views por um ícone. |
| **SegmentedControl** | Trilho `sunken`, raio `md`, segmento selecionado `plum` com texto `pink`. Altura 44. `accessibilityRole="tab"`. |
| **InviteQrScanner** | Câmera traseira com moldura rosa, leitura de links de convite, explicação de permissão e opção de tentar novamente. O campo de código fica no painel inferior da tela. |
| **Switch** | Switch nativo com `trackColor` pinkDeep. |
| **DayChips** | Sete chips (S T Q Q S S D) de 40×40, selecionado plum com texto pink. |
| **TimePicker** | Seletor nativo de horário. |

### Conteúdo

| Componente | Regras |
| --- | --- |
| **Card** | `surface`, borda `line`, raio `lg`, padding `md`. |
| **BrandMark** | Troféu Ionicons num quadrado rosa de 36 e nome do app em `title2`. |
| **HeroCard** | `plum`, raio `lg`, padding `xl`, título `display` pink, texto `callout` onPlumMuted. Boas-vindas, check-in confirmado e resultado. |
| **ListRow** | `surface`, borda `line`, raio `md`, padding `sm`, altura mínima 64. Esquerda: Avatar ou ícone. Meio: título `headline` e subtítulo `footnote`. Direita: valor ou seta. |
| **Avatar** | Quadrado raio `sm` para grupos, círculo para pessoas. 42 em listas, 28 em pilhas. Fundo pinkSoft e inicial pinkDeep quando não há foto. |
| **SectionHeader** | Texto `label` em `muted`, margem superior `lg`. |
| **EmptyState** | Card com título `title3`, texto `callout` muted, ícone opcional e até dois botões. |
| **StatusChip** | Pill com texto `footnote` 700 e cores `status.*`. Textos fixos: No horário, Atrasado, Sem registro, Folga, Validado por {nome}, Contestado, Removido, Anulado. |
| **StakesBanner** | Faixa `plum` raio `md` com ícone e o combinado em `pink` ("Perdedor paga uma Coca"). |
| **RankingRow** | Posição, Avatar, nome, contagem `count`, sem registro em `footnote`. A linha de quem está em destaque (vencedor ou perdedor) tem fundo `pinkSoft` (vencedor) ou `redSoft` (perdedor). A linha da própria pessoa mostra "(você)". |
| **HistoryRow** | Variação da RankingRow para Semanas e Meses: posição, Avatar, nome e dois StatusChips, "N venceu" (`status.brand`) e "N pagou" (`status.negative`). |
| **EntryRow** | Data, horário tabular, StatusChip, nota, validador e "marcado por {nome}" quando outra pessoa registrou. |
| **PresetCard** | Linha selecionável com ícone, nome do preset e uma frase de como funciona. Seleção com borda de 2 e indicação para leitores de tela. O combinado aparece no passo seguinte. |
| **ChallengeSummary** | Cartão rosa claro com o resumo do desafio e do combinado, na segunda etapa de Novo grupo. |
| **GroupWizardHeader** | Cabeçalho do Novo grupo com Cancelar ou Voltar, indicador do passo e barra de progresso. |
| **MemberPicker** | Lista de membros com Avatar para escolher "De quem é?". "Eu" vem primeiro. |
| **TodayCard** | Card do topo da Visão geral: estado de hoje ("Ainda sem check-in", "Ninguém atrasou") em StatusChip e o botão de registro do desafio do grupo, com 56 de altura. |
| **StatCard** | Card pequeno, em grade de 2: rótulo `footnote`, número 28/800 e complemento `footnote`. Ex.: "Sua posição 2º · 9 check-ins". |
| **TimelineItem** | Avatar 36, frase em `callout` com nomes em negrito, metadado `footnote` (horário · nota), StatusChip opcional. Itens separados por divisória `line` dentro de um Card por dia. |
| **GroupSwitcher** | Cabeçalho do início: avatar quadrado rosa do grupo, nome em 20/800, subtítulo com membros e o preset, e chevron. Abre a sheet Trocar de grupo. À direita, botão Convidar e avatar do perfil. |
| **BottomSheet** | Modal inferior com fundo fixo e painel animados separadamente. Respeita Reduzir Movimento e aguarda o fechamento para abrir outra tela. |
| **BottomSheetHeader** | Cabeçalho com alça, título central e botão de fechar. |
| **GroupSwitcherSheet** | Sheet Seus grupos, com avatar, identificação do desafio e marca no grupo atual. As ações de criar e entrar ficam no rodapé. |
| **ResultHero** | Como HeroCard, com Avatar grande e o combinado como título. |
| **QRCard** | Variações `checkin` (moldura pink, nome do grupo, contador de validade) e `invite` (moldura neutra, nome do grupo, código embaixo). QR sempre sobre branco puro, com uma margem branca de quatro módulos. |

### Feedback

| Componente | Regras |
| --- | --- |
| **InlineError** | Texto `red`, `accessibilityRole="alert"`. |
| **Spinner** | `ActivityIndicator` cor pinkDeep. Listas usam esqueleto em vez de spinner. |
| **Skeleton** | Blocos `sunken` com os mesmos tamanhos do conteúdo. |
| **Toast** | Mensagem curta no topo, some em 3 s. Para "Registro removido · Desfazer". |
| **ConfirmDialog** | Alerta nativo (`Alert.alert`) para ações destrutivas. |

## Texto e voz

- Interface em português do Brasil. Código, nomes de arquivo e tokens em inglês.
- Tratar a pessoa por "você". Frases completas e curtas.
- Botões dizem a ação: "Bater ponto", "Criar grupo", "Fazer check-in". Nunca "OK" ou "Enviar".
- Erros dizem o que aconteceu e o que fazer: "Não foi possível salvar o grupo. Tente novamente."
- Datas: "qua, 10 de dez", horários "9h04". Usar `Intl.DateTimeFormat('pt-BR')`.
- Contagens no singular e plural certos: "1 atraso", "3 atrasos", "nenhum atraso".
- Nada de linguagem de punição ou vergonha: "Bruno paga uma Coca", não "Bruno foi o pior".

## Acessibilidade

- Área de toque mínima 44×44.
- Todo elemento interativo tem `accessibilityRole` e, se não tiver texto, `accessibilityLabel`.
- Estados com `accessibilityState` (`selected`, `disabled`, `busy`).
- Títulos de tela com `accessibilityRole="header"`.
- Mensagens de erro e confirmação com `accessibilityRole="alert"` ou `AccessibilityInfo.announceForAccessibility`.
- RankingRow lida como uma frase: "1º lugar, Bruno, 4 atrasos, 2 dias sem registro".
- Testar com VoiceOver, TalkBack e fonte no maior tamanho.

## Estrutura do código

```
mobile/
  app/                    rotas (Expo Router), ver docs/LAYOUT.md
  src/
    theme/
      tokens.ts           paleta clara (escura depois), semânticos, tipografia, espaço, cantos
      ThemeProvider.tsx   escolhe o tema e expõe useTheme()
    components/           um componente por arquivo, ver lista acima
    features/
      auth/               telas e hooks de login
      groups/             novo grupo, presets, membros, convites, trocar de grupo
      group/              início do grupo, registros, ranking, linha do tempo, QR, resultado
    lib/
      firebase.ts
      dates.ts            formatação pt-BR, fuso do grupo, semana e mês
```

Regras de implementação:

1. Nenhum hex, tamanho de fonte ou espaçamento solto em telas. Tudo vem de `theme`.
2. Telas compõem componentes; estilos novos só dentro de `src/components`.
3. Antes de criar um componente, procurar na lista acima. Se faltar, criar e acrescentar a linha neste documento no mesmo commit.
4. Toda tela trata carregando, vazio e erro.
5. Conferir no iPhone SE (tela pequena) e num Android médio, com a fonte no maior tamanho, antes de abrir PR.
