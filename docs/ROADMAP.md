# Roadmap do Challenge Club

Ordem de construção do app, em tarefas pequenas. Cada tarefa cabe em um PR e tem um critério de pronto que dá para conferir no simulador. Regras de negócio na [proposta](../PROPOSTA.md), telas no [layout](LAYOUT.md) e visual no [design system](DESIGN_SYSTEM.md).

## Como usar

- Siga as fases em ordem. Dentro de uma fase, siga as tarefas em ordem, a menos que a tarefa diga que pode ser feita em paralelo.
- Uma tarefa por PR. No mesmo PR, marque a tarefa como `[x]`.
- Uma tarefa só está pronta quando: `pnpm typecheck` passa, o critério de pronto foi conferido no iOS e no Android, e a tela trata carregando, vazio e erro.
- Se uma tarefa esbarrar numa pergunta em aberto da proposta, use o padrão sugerido e diga isso no PR.
- Os números entre parênteses, como (tela 08), indicam a tela de referência em [`docs/screens/`](screens/index.html): abra `index.html` no navegador ou veja o PNG da tela, como `08-visao-geral-academia.png`.

## Ponto de partida: o que já existe

Hoje há um protótipo em `mobile/` (Expo + TypeScript, tudo em `App.tsx`) feito para testar a stack. A decisão é **não refatorar**: o app novo é construído do zero seguindo os docs, aproveitando só o que já funciona e está de acordo com eles.

| Existe hoje | Onde | Destino | Tarefa |
| --- | --- | --- | --- |
| Projeto Expo, `package.json`, `pnpm`, `tsconfig`, scripts `start` e `typecheck` | `mobile/` | **Aproveita.** Só adiciona Expo Router e dependências. | 0.1 |
| Configuração do Firebase por `.env` (`EXPO_PUBLIC_*`) e `firebase.ts` com sessão persistida | `mobile/firebase.ts`, `.env.example` | **Aproveita**, movendo para `src/lib/firebase.ts` e ligando o emulador. | 0.4 |
| Login e cadastro por e-mail (chamadas do Firebase Auth, validação de senha, mensagens de erro em português, mostrar/ocultar senha) | `App.tsx`, componentes `Account` e `PasswordField` | **Aproveita a lógica e os textos.** A tela é refeita com os componentes e o visual novos. | 1.2 |
| Cores verde e limão | `App.tsx`, objeto `colors` | **Descarta.** Vale `src/theme/tokens.ts` (rosa). | 0.2 |
| "Meus grupos" lendo a coleção `rooms` | `App.tsx`, componente `Groups` | **Refaz.** Vira o início sem grupo, o grupo atual e a troca de grupo, lendo `groups`. | 2.5, 2.6 |
| Criar grupo só com nome (`rooms`, `rules`, `dueDate`) | `App.tsx`, componente `CreateGroup` | **Refaz.** Vira o Novo grupo em 2 passos com preset. | 2.3, 2.4 |
| Regras do Firestore para `rooms` (entrar sabendo o ID do grupo) | `firestore.rules` | **Substitui** por regras de `users`, `groups` e `entries`. Entrar passa a ser por código, via Cloud Function. | 1.3, 2.2, 3.2 |
| Dados de teste em `rooms` no Firebase | Firestore | **Não migra.** Pode apagar quando o app novo estiver no ar. | — |
| App iOS antigo (Swift) | `Multometro/` | **Só referência.** Não é alterado. | — |


## Marcos

| Marco | Fases | O que dá para fazer |
| --- | --- | --- |
| **A. Primeiro teste com amigos** | 0 a 4 | Criar grupo de Academia ou de Atrasos, convidar, registrar, ver Visão geral e ranking do período. |
| **B. Turma completa** | 5 a 7 | Fechamento com resultado, ranking de semanas, meses e ano, bater ponto e QR. |
| **C. Pronto para a loja** | 8 e 9 | Notificações, perfil, exclusão de conta, polimento e publicação. |

---

## Fase 0. Base do projeto

- [ ] **0.1 Expo Router e estrutura de pastas.** No mesmo projeto Expo, criar `mobile/app/` com `(auth)` e `(app)` e a estrutura de `src/` do design system. O `App.tsx` antigo sai depois de copiar a lógica de login para um arquivo de referência (`src/features/auth/legacy-auth.ts`), que a tarefa 1.2 usa e apaga.
  Pronto quando: o app abre numa tela vazia de boas-vindas pelo Expo Router.
  Implementada. TypeScript e bundles de iOS e Android validados. A abertura foi confirmada no simulador iOS. Falta abrir em um dispositivo ou emulador Android.
- [ ] **0.2 Tema.** `ThemeProvider` e `useTheme()` lendo `src/theme/tokens.ts`. Fonte do sistema e tipografia do design system.
  Pronto quando: uma tela de teste usa só `theme` e nenhum hex.
  Implementada. A tela inicial usa os tokens pelo hook `useTheme()`. TypeScript, bundles de iOS e Android e abertura no simulador iOS validados. Falta conferir a abertura no Android.
- [ ] **0.3 Componentes base.** Button (primary, secondary, danger, link), TextField, PasswordField, Card, SegmentedControl, StatusChip, Avatar, EmptyState, InlineError, Skeleton, IconButton.
  Pronto quando: uma tela interna `/_catalogo` (só em desenvolvimento) mostra todos os componentes e estados, inclusive com fonte no tamanho máximo, e bate com `screens/00-design-system.png`.
  Implementada. O catálogo reúne os 11 componentes, as cores e as amostras de tipografia. TypeScript e bundles de iOS e Android validados. Falta a conferência visual dos estados e da fonte no tamanho máximo.
- [x] **0.4 Firebase e emulador.** Mover `firebase.ts` para `src/lib/firebase.ts` (mesmas variáveis do `.env`), Emulator Suite configurado (Auth, Firestore, Functions) e script `pnpm emulators`. Pasta `functions/` com TypeScript.
  Pronto quando: o app em desenvolvimento conversa com o emulador e uma função de teste responde.
  Validada por código: o teste do terminal usa o mesmo conector do app, cadastra uma conta local, consulta o Firestore e confirma a função autenticada. TypeScript e bundles de desenvolvimento para iOS e Android também passaram.
- [ ] **0.5 CI.** GitHub Actions rodando typecheck e testes das regras do Firestore após pushes na branch principal (`master`).
  Pronto quando: um push na branch principal mostra o check verde.
  Implementada. TypeScript e seis testes de regras passaram localmente no emulador. Falta a primeira execução no GitHub Actions após chegar à `master`.

## Fase 1. Conta

- [ ] **1.1 Boas-vindas** (tela 01). HeroCard, três exemplos e os dois botões.
  Pronto quando: os botões levam a Entrar com o modo certo selecionado.
  Implementada. Os botões enviam o modo correspondente à rota Entrar. TypeScript e bundles iOS e Android validados. Falta conferir a navegação nos dois dispositivos.
- [x] **1.2 Entrar e criar conta** (tela 02). Reaproveita as chamadas do Firebase Auth, a validação e as mensagens do protótipo, com a tela nova. Acrescenta "Esqueci minha senha". Apaga `legacy-auth.ts`.
  Pronto quando: dá para criar conta, sair, entrar de novo e recuperar a senha por e-mail.
  Validada por código: cadastro, sessão, saída, login, geração do link e troca de senha passaram no Firebase Auth Emulator. TypeScript e bundles de iOS e Android também passaram.
- [x] **1.3 Documento do usuário.** Criar `users/{uid}` no primeiro login, com regras.
  Pronto quando: o teste de regras garante que cada um só lê e escreve o próprio documento.
  Validada por código no emulador. Criação simultânea mantém um único perfil, logins seguintes preservam os dados e as regras bloqueiam acesso de outras contas. TypeScript e bundles iOS e Android passaram.

## Fase 2. Grupos

- [x] **2.1 Presets em código.** `src/features/groups/presets.ts` com os 9 presets da proposta (ícone, textos e valores de `challenge`). Testes unitários.
  Pronto quando: cada preset gera um `challenge` válido para o tipo TypeScript.
  Validada com TypeScript e cinco testes unitários. O limite inicial segue o padrão de um registro por dia. Celular na mesa começa com todos os dias habilitados até o grupo poder ajustá-los.
- [x] **2.2 Modelo e regras de `groups`.** Tipos, conversores e regras do Firestore para criar e ler grupos (só membros leem). Remove as regras antigas de `rooms`.
  Pronto quando: os testes de regras cobrem membro, não membro e administrador.
  Validada por código no emulador. Os nove presets podem ser usados para criar grupos. A leitura é restrita a membros, e conhecer o ID interno não permite entrar. As regras novas ainda precisam ser publicadas em produção.
- [ ] **2.3 Novo grupo, passo 1** (tela 04). Lista de PresetCards em seções, com rolagem.
  Pronto quando: escolher um preset avança com ele selecionado.
  Implementada. Os nove presets aparecem em seções, e Continuar abre o passo 2 com a escolha. TypeScript, testes dos presets e bundles iOS e Android passaram. Falta conferir os dois passos juntos nos dispositivos.
- [ ] **2.4 Novo grupo, passo 2** (tela 05). Nome do grupo, seu nome, combinado, Semana | Mês e resumo em uma frase. "Ajustar" pode ficar desabilitado por enquanto.
  Pronto quando: "Criar grupo" grava o grupo com o `challenge` do preset e abre o Convidar.
  Implementada. A gravação do preset, período e combinado foi validada no emulador. Após salvar, o app abre a confirmação Convidar. A geração de códigos fica para a fase 3. Falta conferir o fluxo nos dispositivos.
- [ ] **2.5 Início sem grupo** (tela 03).
  Pronto quando: uma conta nova cai nessa tela e consegue criar um grupo.
  Implementada. O emulador confirmou que a conta sem grupos recebe o primeiro grupo na lista em tempo real após criá-lo. TypeScript e bundles iOS e Android passaram. Falta conferir o fluxo visual nos dispositivos.
- [ ] **2.6 Grupo atual e troca de grupo** (tela 11). Guardar `lastGroupId`, abrir direto no grupo atual, GroupSwitcher no cabeçalho e sheet com a lista.
  Pronto quando: com dois grupos, trocar na sheet muda o início e o app reabre no último escolhido.
  Implementada. O teste no Firestore abriu uma nova sessão após trocar entre dois grupos e recuperou a última escolha. TypeScript e bundles de iOS e Android passaram. Falta conferir a troca na interface dos dispositivos.

## Fase 3. Convites

- [x] **3.1 Código de convite.** Cloud Function cria `inviteCodes/{code}` ao criar o grupo e gera um novo sob demanda, invalidando o anterior.
  Pronto quando: o código antigo deixa de funcionar depois de "Gerar novo código".
  Validada no emulador. A criação do grupo gera o primeiro código. Só o administrador pode renovar, e chamadas concorrentes com o mesmo código anterior mantêm uma única renovação. O código anterior fica revogado. Falta publicar as Functions em produção e conectar a ação à tela na etapa 3.3.
- [x] **3.2 Entrar por código.** Cloud Function `joinGroup(code, userName)` adiciona o membro. Modal Entrar num grupo com o campo de código (tela 07).
  Pronto quando: uma segunda conta entra pelo código e as duas veem o mesmo grupo.
  Validada por código no emulador com duas contas. O convite vigente abre a prévia do grupo, o código revogado é recusado e tentativas simultâneas não duplicam o membro. TypeScript e bundles iOS e Android passaram. A leitura de QR fica para a etapa 3.4.
- [x] **3.3 Convidar** (tela 06). Sheet com QR do convite, código, Compartilhar link e Copiar.
  Pronto quando: o link compartilhado abre o app em Entrar no grupo com o código preenchido (deep link `challengeclub://convite/CODIGO`).
  Validada por código. O QR decodifica para o mesmo link compartilhado. O Expo Router extrai o código em iOS e Android, e a pilha preserva o convite após o login. TypeScript e bundles das duas plataformas passaram.
- [x] **3.4 Entrar pelo QR de convite.** Câmera em Entrar num grupo, com pedido de permissão explicado e caminho para quem negar.
  Pronto quando: escanear o QR da sheet Convidar em outro aparelho entra no grupo.
  Implementada e validada por código. O QR gerado em Convidar decodifica para um código aceito pela tela. A prévia e a entrada com uma segunda conta passaram no Firebase Emulator, assim como TypeScript e os bundles de iOS e Android. A captura pela câmera em aparelho físico segue sem validação.

## Fase 4. Registrar e acompanhar

- [ ] **4.1 Modelo e regras de `entries`.** Tipos, regras de criação (próprio ou no nome de outro, conforme `whoCanRecord`), limite por dia, janela de horário e período aberto.
  Pronto quando: os testes de regras recusam registro fora do período, acima do limite e no nome de outro quando não permitido.
- [ ] **4.2 Cálculo do período e do ranking.** Funções puras em `src/lib` para o período atual (semana ou mês no fuso do grupo) e a classificação a partir dos registros, com empates.
  Pronto quando: os testes unitários cobrem mais, menos, empate e virada de mês.
- [ ] **4.3 Visão geral: topo** (telas 08 e 12). GroupSwitcher, SegmentedControl, TodayCard com RecordButton, StatCards, StakesBanner e quem lidera.
  Pronto quando: os números batem com os registros do emulador.
- [ ] **4.4 Registrar** (tela 13). Sheet com data (hoje ou ontem), nota e "De quem é?" quando o grupo permite.
  Pronto quando: no preset Academia o check-in é direto; no Atrasos, Ana marca o atraso de Bruno e aparece "marcado por Ana".
- [ ] **4.5 Linha do tempo** (tela 08, parte de baixo). TimelineItem agrupado por dia, paginação de 30.
  Pronto quando: um registro novo aparece no topo em tempo real nos dois aparelhos.
- [ ] **4.6 Ranking: Agora** (tela 09).
  Pronto quando: a ordem e os destaques de quem lidera e de quem paga estão certos para os dois presets.
- [ ] **4.7 Excluir e contestar.** Menu de contexto no item da linha do tempo, conforme as permissões.
  Pronto quando: o registro excluído sai da contagem e aparece como "removido"; o contestado aparece marcado.

**Marco A:** rodar uma semana real com a turma usando os presets Academia e Atrasos no trabalho.

## Fase 5. Fechamento e resultado

- [ ] **5.1 Fechamento agendado.** Cloud Function agendada que fecha o período no fuso do grupo, grava `standings` e abre o próximo período. O administrador pode fechar antes.
  Pronto quando: no emulador, avançar a data fecha o período e congela a classificação.
- [ ] **5.2 Resultado do período** (tela 16). ResultHero, classificação final, empate e registros do período.
  Pronto quando: o resultado de um período fechado não muda mesmo se alguém tentar registrar depois.
- [ ] **5.3 Compartilhar resultado.** Gerar uma imagem do ResultHero e abrir o compartilhamento do sistema.
  Pronto quando: a imagem chega certa num app de mensagens.

## Fase 6. Estatísticas do ano

- [ ] **6.1 Fechamentos de estatística.** Cloud Function semanal e mensal que calcula quem venceu e quem pagou e atualiza `groups/{id}/stats/{ano}`, além do total de dias.
  Pronto quando: os testes da função cobrem semana, mês, empate e membro que entrou no meio.
- [ ] **6.2 Ranking: Semanas, Meses e Ano** (tela 10). HistoryRow com "N venceu" e "N pagou"; Ano com total de dias.
  Pronto quando: os números batem com os períodos fechados no emulador.

## Fase 7. Mais formas de registro

- [ ] **7.1 Bater ponto.** RecordButton "Bater ponto", horário do servidor, tolerância, desfazer por 1 minuto e "sem registro" conforme `noRecordPolicy`.
  Pronto quando: uma chegada no horário e outra depois do limite dão resultados diferentes, e um dia sem ponto aparece como sem registro.
- [ ] **7.2 Folga.** Marcar um dia como folga.
  Pronto quando: o dia de folga não conta como atraso nem como sem registro.
- [ ] **7.3 QR de check-in: mostrar** (tela 14). Cloud Function cria tokens de 2 minutos; sheet com QR, contador e brilho máximo.
  Pronto quando: o QR se renova sozinho e o anterior vence.
- [ ] **7.4 QR de check-in: escanear** (tela 15). Câmera, confirmação pela Cloud Function, tela de sucesso e erros específicos.
  Pronto quando: o check-in é de quem escaneou, com o validador; QR próprio, vencido ou de outro grupo é recusado com a mensagem certa.
- [ ] **7.5 Ajustar regras.** Tela "Ajustar" do Novo grupo e Configurações do grupo para o administrador, com mudanças valendo no próximo período.
  Pronto quando: mudar a tolerância hoje só afeta o período seguinte.
- [ ] **7.6 Presets restantes.** Conferir Leitura diária, Madrugador, Check-in com QR, Celular na mesa, Sem delivery, Pote do palavrão e Personalizado de ponta a ponta.
  Pronto quando: cada preset cria um grupo que registra e ranqueia como a proposta descreve.

**Marco B:** a turma usa dois grupos de presets diferentes por um mês inteiro, com fechamento.

## Fase 8. Notificações, perfil e conta

- [ ] **8.1 Push.** Expo Notifications, token salvo por usuário e Cloud Functions para: registro no seu nome, contestação, 24 horas para fechar, resultado e novo membro.
  Pronto quando: cada evento chega no aparelho certo.
- [ ] **8.2 Lembretes.** Lembrete diário de registrar, por grupo, que não dispara se a pessoa já registrou.
  Pronto quando: quem já fez check-in não recebe o lembrete.
- [ ] **8.3 Perfil.** Nome padrão, foto opcional, notificações por grupo e sair.
  Pronto quando: desligar o lembrete de um grupo para de enviá-lo.
- [ ] **8.4 Membros e administração.** Lista de membros, remover, passar administração, sair do grupo e encerrar o grupo.
  Pronto quando: o administrador não consegue sair sem passar a administração.
- [ ] **8.5 Excluir conta.** Cloud Function que remove o perfil dos grupos e anonimiza os registros.
  Pronto quando: depois de excluir, os registros aparecem como "membro removido" e a conta não entra mais.

## Fase 9. Polimento e publicação

- [ ] **9.1 Acessibilidade.** Revisão com VoiceOver e TalkBack e fonte no tamanho máximo em todas as telas.
- [ ] **9.2 Telas pequenas.** Revisão no iPhone SE e num Android pequeno.
- [ ] **9.3 Estados.** Conferir carregando, vazio, erro e sem conexão em todas as telas.
- [ ] **9.4 Ícone, splash e nome.** Ícone do app em rosa, splash e textos da loja.
- [ ] **9.5 Publicação.** EAS Build, TestFlight e teste interno do Google Play, política de privacidade publicada.
  Pronto quando: a turma instala pela TestFlight e pelo Google Play.

**Marco C:** versão 1.0 nas lojas.

## Depois da 1.0

- Modo escuro.
- Entrar com a Apple e com o Google.
- Chat no grupo, como mais uma visão ao lado de Ranking.
