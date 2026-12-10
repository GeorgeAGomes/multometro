# Proposta de layout

Mapa de telas, navegação e conteúdo de cada tela do Challenge Club. Os componentes e estilos citados estão no [design system](DESIGN_SYSTEM.md). As regras de negócio estão na [proposta](../PROPOSTA.md).

**Telas desenhadas:** cada tela está em [`docs/screens/`](screens/index.html) como HTML que abre sozinho no navegador e como PNG (por exemplo `screens/08-visao-geral-academia.png`); `screens/index.html` mostra todas lado a lado. É a referência visual para qualquer pessoa ou IA. A fonte editável é o [canvas Challenge Club: telas do app](https://claude.ai/artifact/SBLT4MBnM6x8sJuRyLrL4z) (privado), com 16 telas em iPhone de 390×844 no tema claro e um quadro do design system. Os esboços em texto abaixo descrevem as mesmas telas e os estados que o canvas não mostra. Quando o canvas e este texto divergirem, vale este texto.

| Tela (`docs/screens/`) | Conteúdo |
| --- | --- |
| 1–2 | Boas-vindas, Entrar |
| 3 | Início sem grupo |
| 4–5 | Novo grupo: desafio, nome e combinado |
| 6–7 | Convidar, Entrar num grupo |
| 8 | Visão geral com linha do tempo (grupo de academia) |
| 9–10 | Ranking: Agora, Meses |
| 11 | Trocar de grupo |
| 12 | Visão geral (grupo de atrasos) |
| 13 | Registrar no nome de outro |
| 14–15 | Mostrar QR de check-in, Check-in confirmado |
| 16 | Resultado do período |

## Princípios

1. **Uma ação principal por tela.** A tela do grupo existe para registrar. O botão de registro é o maior elemento e fica no topo da Visão geral.
2. **O grupo é a casa.** Quem já tem grupo abre o app direto na tela do grupo, com o que precisa de ação hoje no topo. Trocar de grupo é um toque no nome do grupo.
3. **O ranking conta a história.** Contagem, posição e o combinado aparecem juntos. Ninguém precisa abrir outra tela para saber quem está perdendo.
4. **Tudo é auditável.** Qualquer número do ranking abre o histórico que o compõe.
5. **Nativo em cada plataforma.** Navegação em pilha com voltar do sistema, sheets para tarefas curtas, teclado e área segura respeitados.
6. **Tema claro primeiro.** O modo escuro vem depois; por isso nenhuma tela usa cor fora dos tokens semânticos.

## Navegação

Stack raiz com Expo Router. **Sem barra de abas.** Depois do login:

- Sem grupo: tela "Início sem grupo" com Criar grupo e Entrar num grupo.
- Com grupo: a tela inicial é o **grupo atual** (o último aberto). No topo, o nome do grupo abre a lista para trocar de grupo, e o avatar à direita abre o Perfil. Logo abaixo, um controle segmentado alterna entre **Visão geral** e **Ranking**. A linha do tempo fica dentro da Visão geral. Chat fica para depois e entraria como mais um segmento. Ao lado do avatar, um botão Convidar.

```
(auth)
  boas-vindas  ──>  entrar / criar conta
(app)
  início
    ├─ sem grupo                       criar ou entrar
    └─ grupo atual  [Visão geral | Ranking]
         ├─ Trocar de grupo (sheet)    lista de grupos, criar, entrar
         ├─ Registrar (sheet)          ocorrência / no nome de outro / folga
         ├─ Escanear QR (tela cheia)
         ├─ Mostrar meu QR (sheet)
         ├─ Histórico de um membro
         ├─ Resultado do período
         ├─ Configurações do grupo     regras, membros, convite
         └─ Convidar (sheet)
  perfil (avatar no topo)
       ├─ Notificações
       └─ Conta (sair, excluir conta)
Modais globais
  ├─ Novo grupo (2 passos: desafio, nome e combinado)
  └─ Entrar no grupo (código ou escanear QR de convite)
Deep links
  challengeclub://convite/CODIGO      abre "Entrar no grupo" preenchido
  challengeclub://grupo/ID            abre o grupo
```

Cada grupo tem um desafio só, então não existe tela de desafio separada: a tela do grupo é o desafio.

Rotas sugeridas em `mobile/app/`:

```
app/
  _layout.tsx
  (auth)/index.tsx            boas-vindas
  (auth)/entrar.tsx           entrar ou criar conta
  (app)/_layout.tsx           guarda o grupo atual
  (app)/inicio.tsx           início: sem grupo ou grupo atual (Visão geral | Ranking)
  (app)/novo-grupo.tsx        passo 1: desafio
  (app)/novo-grupo/nome.tsx   passo 2: nome e combinado
  (app)/grupos/[groupId]/configuracoes.tsx
  (app)/grupos/[groupId]/historico/[uid].tsx
  (app)/grupos/[groupId]/resultado/[periodId].tsx
  (app)/grupos/[groupId]/escanear.tsx
  (app)/convidar/[groupId].tsx  QR, código e compartilhamento
  (app)/entrar-no-grupo.tsx  código de convite
  (app)/perfil.tsx
  convite/[code].tsx
```

## Telas

Cada tela lista: objetivo, conteúdo em ordem, ação principal e estados obrigatórios (carregando, vazio, erro).

### 1. Boas-vindas e login

Boas-vindas: marca, HeroCard ameixa com "Cada turma tem seu combinado." em rosa, três exemplos de desafio e os botões **Criar minha conta** e **Já tenho conta**. Entrar: controle segmentado Entrar / Criar conta, e-mail e senha.

```
┌──────────────────────────────┐
│ [marca] Challenge Club       │
│ ┌──────────────────────────┐ │
│ │ Cada turma tem           │ │  HeroCard
│ │ seu combinado.           │ │
│ │ Reúna seus amigos...     │ │
│ └──────────────────────────┘ │
│ ┌──────────────────────────┐ │
│ │ [ Entrar | Criar conta ] │ │  SegmentedControl
│ │ E-mail                   │ │  TextField
│ │ Senha            (olho)  │ │  PasswordField
│ │ [ Entrar no Challenge  ] │ │  Button primary
│ └──────────────────────────┘ │
└──────────────────────────────┘
```

No modo Entrar, **Esqueci minha senha** fica abaixo do campo Senha e abre a recuperação por e-mail. O botão principal fica no rodapé, como na tela de referência. No modo Criar conta, o formulário pede confirmação da senha.

### 2. Início sem grupo

Marca no topo e avatar do perfil à direita. Um cartão explica que a pessoa ainda não está em nenhum grupo, com **Criar grupo** (principal) e **Entrar num grupo** (secundário, abre código ou câmera).

### 3. Início do grupo: Visão geral

```
┌──────────────────────────────┐
│ [A] Academia da firma ⌄ (+)(A)│  troca de grupo · convidar · perfil
│     5 membros · Academia     │
│ [ Visão geral |  Ranking  ]  │  SegmentedControl
│ ┌──────────────────────────┐ │
│ │ Hoje · sem check-in      │ │  TodayCard
│ │ [    Fazer check-in    ] │ │  botão do desafio do grupo
│ └──────────────────────────┘ │
│ ┌──────────┐ ┌───────────┐   │
│ │ 2º       │ │ 21 dias   │   │  StatCard: posição, fechamento
│ └──────────┘ └───────────┘   │
│ Quem for menos paga o açaí   │  StakesBanner
│ Liderando: Carla 12      >   │  -> Ranking
│ Linha do tempo · hoje        │
│ (C) Carla fez check-in 7h12  │  TimelineItem
│ (D) Diego fez check-in 6h48  │
│ Ontem ...                    │  rola
└──────────────────────────────┘
```

- O TodayCard mostra o estado de hoje e o botão principal, que muda conforme o desafio do grupo:
  - Bater ponto: "Bater ponto". Depois de bater: "Ponto às 9h04" desabilitado, com "Desfazer" por 1 minuto.
  - Registrar só o que conta: "Fazer check-in", "Registrar atraso" ou "Registrar leitura". Abre uma sheet com data (hoje ou ontem) e nota.
  - Se qualquer membro pode registrar no nome de outro, a sheet começa com "De quem é?" e a lista de membros; "Eu" vem primeiro. O registro mostra "marcado por Ana".
  - Com janela de horário, fora da janela o botão fica desabilitado com "Só conta até 8h00".
  - Com QR: "Escanear QR", e "Mostrar meu QR" como botão secundário no mesmo cartão.
- Dois StatCards: sua posição (ou sua contagem) e quanto falta para fechar o período.
- Quem lidera, ou quem está pagando o combinado por enquanto, com link para o Ranking.
- Abaixo, a linha do tempo (descrita a seguir). A tela rola.

### 4. Início do grupo: Ranking

Seletor no topo: **Agora | Semanas | Meses | Ano**.

- **Agora**: a classificação do período em andamento (o do combinado), com o StakesBanner. Destaque rosa para quem lidera e vermelho para quem está pagando o combinado.
- **Semanas**: quantas semanas cada membro venceu e quantas pagou no ano. Cada semana fecha sozinha no domingo, mesmo quando o combinado é mensal.
- **Meses**: o mesmo, contando os meses fechados no ano.
- **Ano**: total de dias com registro válido no ano (ex.: dias com check-in), do maior para o menor.
- Em Semanas e Meses, cada linha mostra dois chips: "5 venceu" (rosa) e "1 pagou" (vermelho). A ordem é por vitórias e, no empate, por menos pagamentos.
- Link "Meses anteriores" leva aos resultados encerrados.

### 5. Linha do tempo (dentro da Visão geral)

Todos os registros do grupo em ordem cronológica, do mais recente para o mais antigo, agrupados por dia (Hoje, Ontem, depois a data).

- Cada item (TimelineItem): avatar de quem é o registro, frase curta ("Carla fez check-in", "Ana marcou um atraso do Bruno"), horário, nota se houver, e um StatusChip (Atrasado, Validado por Bruno, Contestado, Folga, Removido).
- Entram check-ins, ocorrências, folgas, registros no nome de outro, contestações, exclusões e o fechamento de período ("Novembro encerrado: Bruno paga uma Coca").
- Tocar em um item abre o menu de contexto com Contestar ou Excluir, conforme as permissões.
- Carrega mais ao rolar (paginação de 30 itens). Vazio: "Nenhum registro ainda".

### Trocar de grupo (sheet)

Abre ao tocar no nome do grupo. Lista os grupos com o desafio e a sua posição ("Academia · você em 2º"), marca o atual e tem **Criar grupo** e **Entrar** no rodapé. Escolher um grupo troca o início e vira o novo grupo padrão.

### Membros e convite

- Membros: aberto pelo subtítulo "5 membros". Lista com nome no grupo, papel e ações do administrador (remover, passar administração) em menu de contexto.
- Convidar (sheet): QR de convite grande para a outra pessoa escanear ali mesmo, o código (`ACAD-7K4P9M`) embaixo, e os botões Compartilhar link e Copiar código. Administrador vê "Gerar novo código", que invalida o anterior. Esse QR é visualmente diferente do QR de check-in: título "Entrar em Academia da firma" e moldura neutra, enquanto o de check-in tem moldura rosa e contador de validade.
- Entrar num grupo: câmera com moldura rosa e painel inferior para digitar o código. O app explica o acesso antes de pedir permissão e oferece Abrir Ajustes se o sistema bloquear novos pedidos. O código lido ou digitado abre a prévia do grupo para confirmar o nome e a entrada.
- Entrar no grupo (modal): câmera para o QR de convite e campo para o código. Antes de confirmar, mostra o nome do grupo e pede "Seu nome no grupo".

### 6. Novo grupo (2 passos)

Modal em tela cheia com barra de progresso.

1. **Desafio**: todos os presets como cartões (PresetCard), em seções nesta ordem: **Hábitos** (Academia, Leitura diária, Madrugador), **Pontualidade e presença** (Atrasos no trabalho, Check-in com QR), **Brincadeiras da turma** (Celular na mesa), **Mais ideias** (Sem delivery, Pote do palavrão) e **Do seu jeito** (Personalizado). A lista rola. Cada cartão tem ícone, nome e uma frase de como funciona.
2. **Nome e combinado**: o preset escolhido no topo com o link **Ajustar** (abre as regras avançadas: quem vence, dias que contam, limite por dia, horário e tolerância, janela de horário, quem pode registrar e apagar, QR obrigatório), nome do grupo, seu nome no grupo, o combinado e o período (Semana | Mês). Termina com um resumo em uma frase: "Todo mês, cada ida à academia vale um check-in por dia. Quem tiver menos paga o açaí."

Botão final: **Criar grupo**, que leva direto ao Convidar.

### 7. Registrar (sheet)

Aberta pelo botão do TodayCard nos desafios de registrar só o que conta. Data (hoje ou ontem), nota opcional e, se o grupo permitir, "De quem é?". O botão diz a ação completa: "Registrar atraso do Bruno".

### 8. Escanear QR e mostrar QR

- **Escanear**: câmera em tela cheia, moldura central, texto "Escaneie o QR de outro membro". Sucesso: tela ameixa com "Check-in confirmado · validado por Bruno", a sua posição atualizada e vibração. Erro: mensagem específica (código vencido, é o seu próprio código, outro grupo, limite do dia atingido) e botão Tentar de novo.
- **Mostrar meu QR**: sheet com QR grande sobre fundo branco e moldura rosa, nome do grupo, contador de validade ("renova em 1:42") e brilho da tela no máximo enquanto aberta.
- Sem permissão de câmera: explicação e botão Abrir ajustes.

### 9. Histórico de um membro

Lista agrupada por semana de EntryRow com data, horário, StatusChip, nota e validador. Ações por linha (menu de contexto): Excluir (só o próprio, período aberto), Contestar (registros de outras pessoas), Anular (administrador, se contestado).

### 10. Resultado do período

```
┌──────────────────────────────┐
│ Novembro encerrado           │
│ ┌──────────────────────────┐ │
│ │ (B)                      │ │  ResultHero
│ │ Bruno paga uma Coca      │ │
│ │ 7 atrasos                │ │
│ └──────────────────────────┘ │
│ Classificação final          │
│ 1 Bruno 7 · 2 Ana 3 · ...    │
│ [ Compartilhar resultado ]   │
│ Ver registros do período  >  │
└──────────────────────────────┘
```

Empate: o ResultHero mostra todos os nomes ("Bruno e Ana empataram com 7") e o texto "Resolvam conforme o combinado". "Compartilhar resultado" gera uma imagem no estilo do ResultHero para mandar no grupo de mensagens.

### 11. Perfil

Nome padrão, foto opcional, e-mail, Notificações (por grupo), Sair, Excluir conta (destrutivo, com confirmação digitando "EXCLUIR").

## Ordem de construção

Está no [roadmap](ROADMAP.md), em etapas pequenas com critério de pronto.
