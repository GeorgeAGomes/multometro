# Challenge Club

**Cada turma tem seu combinado.**

O Challenge Club transforma hábitos, frequência e pontualidade em competições de grupo. A turma escolhe o desafio, combina o que vale o resultado e registra no dia a dia. No fim de cada período, o app mostra quem ganhou ou quem fica com a consequência combinada.

Três regras deixam o app simples:

1. **Cada grupo tem um desafio só.** Uma turma que quer disputar academia e atrasos cria dois grupos; trocar de grupo é um toque. A tela do grupo é a tela do desafio.
2. **O app não movimenta dinheiro.** O prêmio ou a consequência é um texto combinado pela turma ("quem for menos paga o açaí") e quem cumpre é o grupo, fora do app.
3. **É para amigos.** O público são grupos de amigos ou turmas com um objetivo em comum, não empresas controlando ponto de equipe.

> Documentos relacionados:
> [Roadmap](docs/ROADMAP.md) · [Proposta de layout](docs/LAYOUT.md) · [Design system](docs/DESIGN_SYSTEM.md) · [Telas desenhadas](https://claude.ai/artifact/SBLT4MBnM6x8sJuRyLrL4z) · [Guia para IAs e colaboradores](AGENTS.md)

## O app em uma página

1. **Entrar.** Conta com e-mail e senha.
2. **Criar um grupo em 2 passos.** Escolher o desafio num preset e depois dar nome ao grupo, escrever o combinado e escolher semana ou mês.
3. **Convidar.** Código curto, link ou QR de convite.
4. **Registrar no dia a dia.** A tela inicial é o grupo atual. No topo, um botão grande faz o registro do dia ("Fazer check-in", "Registrar um atraso", "Bater ponto").
5. **Acompanhar.** Visão geral com a sua posição, o combinado, quem lidera e a linha do tempo de todos os registros. Ranking com quatro visões: Agora, Semanas, Meses e Ano.
6. **Fechar o período.** O app congela a classificação, mostra quem venceu ou pagou e começa o próximo período.

## Presets de desafio

Cada preset é só um conjunto de valores para os campos de [Configuração do desafio](#configuração-do-desafio). Depois de escolher, a turma pode ajustar qualquer campo. Na tela, todos aparecem como cartões, nesta ordem:

| Seção | Preset | O que conta | Quem registra | Validação | Quem vence | Exemplo de combinado |
| --- | --- | --- | --- | --- | --- | --- |
| Hábitos | **Academia** | Cada ida, no máximo uma por dia. | A própria pessoa. | Nenhuma. | Mais check-ins. | Quem for menos paga o açaí. |
| Hábitos | **Leitura diária** | Um dia com leitura, uma por dia. | A própria pessoa, com nota opcional. | Nenhuma. | Mais dias de leitura. | Quem ler menos escolhe o próximo livro. |
| Hábitos | **Madrugador** | Check-in antes de um horário (ex.: 8h). Depois não conta. | A própria pessoa. | Opcional. | Mais check-ins no horário. | Quem acordar menos cedo faz o café. |
| Pontualidade e presença | **Atrasos no trabalho** | Só os atrasos, de segunda a sexta. | Qualquer membro marca no nome de outro. | O administrador pode apagar. | Mais atrasos perde. | Quem atrasar mais paga uma Coca. |
| Pontualidade e presença | **Check-in com QR** | Cada presença confirmada. | A própria pessoa, escaneando o QR de outro membro. | Obrigatória por QR. | Mais check-ins. | Quem faltar mais no futebol paga a quadra. |
| Brincadeiras da turma | **Celular na mesa** | Cada vez que alguém pega o celular no encontro, só nos dias do rolê. | Qualquer membro marca no nome de outro. | Opcional por QR. | Mais marcações perde. | Quem mexer mais paga a sobremesa. |
| Mais ideias | **Sem delivery** | Cada pedido de delivery. | A própria pessoa. | Nenhuma. | Mais pedidos perde. | Quem pedir mais cozinha para a turma. |
| Mais ideias | **Pote do palavrão** | Cada palavrão dito no grupo. | Qualquer membro marca no nome de outro. | O administrador pode apagar. | Mais palavrões perde. | Quem falar mais paga a rodada. |
| Do seu jeito | **Personalizado** | A turma escolhe. | A turma escolhe. | A turma escolhe. | A turma escolhe. | — |

## Glossário

Usar sempre estes termos, no app, no código (em inglês entre parênteses) e na documentação.

| Termo | Significado |
| --- | --- |
| **Grupo** (`group`) | A turma e o seu desafio. Tem membros e exatamente um desafio. |
| **Desafio** (`challenge`) | A regra do grupo: o que conta, quem vence, período e combinado. Escolhido ao criar o grupo, a partir de um preset. |
| **Preset** (`preset`) | Configuração pronta de desafio (lista acima). |
| **Membro** (`member`) | Uma conta dentro de um grupo, com o nome que escolheu para aquele grupo. Todo membro participa do desafio. |
| **Administrador** (`admin`) | O membro que criou o grupo, ou a quem a administração foi passada. |
| **Combinado** (`stakes`) | O prêmio ou a consequência, em texto livre. |
| **Período** (`period`) | A rodada do desafio que vale o combinado: uma semana ou um mês. Ao fechar, começa o próximo. |
| **Registro** (`entry`) | Uma linha na linha do tempo: um check-in, uma ocorrência, um ponto ou uma folga. |
| **Ocorrência** | Um registro que soma na contagem (um atraso, uma ida à academia). |
| **Validador** (`validator`) | Membro que mostrou o QR usado num check-in. |
| **Fechamento** (`closing`) | O fim de um período, com a classificação congelada e o combinado aplicado. |

## Configuração do desafio

O passo 2 de "Novo grupo" pede só nome do grupo, seu nome, combinado e período. O resto vem do preset e fica atrás do link **Ajustar**.

| Campo | Opções | Padrão |
| --- | --- | --- |
| Nome do grupo | Texto livre, até 80 caracteres. | Sugerido pelo preset. |
| Combinado | Texto livre, até 120 caracteres. | Exemplo do preset. |
| Período | **Semana** ou **mês**. Renova sozinho ao fechar. | Mês. |
| Quem vence | **Mais ocorrências** ou **menos ocorrências**. | Pelo preset. |
| Destaque do resultado | **Vencedor** (prêmio) ou **perdedor** (consequência). | Pelo preset. |
| Dias que contam | Dias da semana marcados. | Atrasos no trabalho: seg a sex. Demais: todos. |
| Forma de registro | **Bater ponto** (registra toda chegada) ou **registrar só o que conta**. | Pelo preset. |
| Horário e tolerância | Só para bater ponto. Ex.: 9h00 com 10 minutos. | 10 minutos. |
| Janela de horário | Opcional: só conta o check-in feito antes de um horário. | Desligada (Madrugador: 8h00). |
| Limite por dia | Quantas ocorrências por pessoa por dia contam. | 1. |
| Quem pode registrar | **Só a própria pessoa** ou **qualquer membro** no nome de outro. | Pelo preset. |
| Quem pode apagar | **Autor e administrador** ou **só o administrador**. | Autor e administrador. |
| Dias sem registro | Só em bater ponto: **não contam**, **contam como ocorrência** ou **aparecem separados**. | Aparecem separados. |
| Validação por QR | Ligada ou desligada. | Pelo preset. |

Mudanças de regra feitas pelo administrador valem a partir do próximo período.

## Formas de registro

O botão principal da Visão geral muda conforme a forma de registro do grupo.

### Registrar só o que conta

Cada ocorrência vira um registro: uma ida à academia, um atraso, um palavrão.

- Por padrão, cada um registra só o próprio. Se o desafio permitir, **qualquer membro registra no nome de outro** (Ana marca que Bruno chegou atrasado). O registro mostra quem marcou, e o marcado recebe uma notificação e pode contestar.
- Data: hoje ou ontem. Registro retroativo vale até o fim do dia seguinte, dentro do período aberto.
- Nota curta opcional ("cheguei 9h20, trânsito").
- Com janela de horário, um check-in fora da janela é recusado com a mensagem do horário limite.

### Bater ponto em todas as chegadas

Cada membro toca em **Bater ponto** ao chegar. O app compara o horário com a entrada esperada mais a tolerância; depois do limite, soma um atraso.

- O horário é o do servidor (`serverTimestamp`), não o do aparelho.
- O horário esperado vale no fuso do grupo, definido na criação.
- Um ponto por dia. Um segundo toque mostra o ponto já registrado. Há "Desfazer" por 1 minuto.
- Dia que conta e sem ponto fica como **sem registro**, tratado conforme a configuração.
- Qualquer membro pode marcar um dia como **folga** (férias, feriado, atestado). Folga não conta nem vira sem registro.

### Validar o check-in com o QR de outro membro

Se o desafio exigir, quem quer fazer check-in escaneia **o QR que outro membro mostra**. Ana escaneia o QR de Bruno: o check-in é de Ana e Bruno fica como validador.

- O QR carrega um token aleatório que expira em **2 minutos** e se renova sozinho na tela de quem mostra.
- Uma Cloud Function confirma: token válido e não vencido, mesmo grupo, quem escaneia é membro e é diferente de quem gerou, limite do dia não atingido.
- Um QR válido pode validar vários check-ins (Bruno valida Ana e Carla na mesma ida).
- Com a validação ligada, não existe check-in sem QR.
- Esse QR é diferente do QR de convite do grupo, no conteúdo e no visual.

## Registros, correções e contestação

- O autor (ou o administrador, conforme a configuração) pode **excluir** um registro enquanto o período estiver aberto. A exclusão aparece na linha do tempo como "registro removido".
- Registros não são editados. Para corrigir, exclui e registra de novo.
- Qualquer membro pode **contestar** um registro de outra pessoa, com um motivo. O registro fica marcado como contestado. O app não arbitra; o administrador pode anular.
- Depois do fechamento, nenhum registro daquele período muda.

## Acompanhar: Visão geral e Ranking

A tela inicial de quem tem grupo é o **grupo atual**, com duas visões no topo.

**Visão geral**, de cima para baixo:

1. Cartão de hoje com o botão de registro.
2. Sua posição (ou sua contagem) e quantos dias faltam para fechar.
3. O combinado.
4. Quem lidera, ou quem está pagando por enquanto, com link para o Ranking.
5. **Linha do tempo**: todos os registros do grupo em ordem cronológica, do mais recente, agrupados por dia. Inclui check-ins, ocorrências, registros no nome de outro, folgas, contestações, exclusões e fechamentos.

**Ranking**, com o seletor **Agora | Semanas | Meses | Ano**:

- **Agora**: classificação do período em andamento.
- **Semanas**: quantas semanas cada membro venceu e quantas pagou no ano.
- **Meses**: o mesmo, contando meses.
- **Ano**: total de dias com registro válido no ano.

Para Semanas e Meses existirem mesmo quando o combinado é mensal, toda semana (domingo, 23h59) e todo mês (último dia, 23h59) fecham sozinhos **para estatística**. Só o período do combinado gera resultado com prêmio ou consequência.

## Fechamento e resultado

- O período fecha às 23h59 do último dia, no fuso do grupo. O administrador pode fechar antes.
- No fechamento, uma Cloud Function congela a classificação, guarda quais registros contaram e atualiza as estatísticas do ano.
- A tela de resultado mostra quem venceu ou quem paga, com o combinado, e um botão para compartilhar a imagem do resultado.
- Empate mostra todos os empatados. O app não desempata.
- O próximo período começa no dia seguinte, com a contagem zerada.
- Todos os membros recebem uma notificação com o resultado.

## Grupos, convites e papéis

| Ação | Administrador | Membro |
| --- | --- | --- |
| Convidar pessoas | Sim | Sim |
| Editar as regras do desafio | Sim, valendo no próximo período | Não |
| Apagar registros de outros | Sim | Não |
| Anular registro contestado | Sim | Não |
| Remover membro | Sim | Não |
| Encerrar o grupo | Sim | Não |
| Sair do grupo | Passa a administração antes | Sim |

Convites:

- **Código curto** (ex.: `ACAD-4821`), **link** que abre o app e **QR de convite**, todos do mesmo convite. O administrador pode gerar um novo, que invalida o anterior.
- O ID interno do grupo nunca funciona como convite.
- Quem entra no meio de um período participa a partir do dia em que entrou. A contagem não é proporcional.

Conta e privacidade:

- O app oferece **excluir minha conta** (exigência da App Store). O perfil sai dos grupos e os registros ficam como "membro removido".
- Registros e horários só são vistos pelos membros do grupo.

## Notificações

| Quando | Para quem |
| --- | --- |
| Lembrete de registrar, no horário esperado ou no fim da tarde, se ainda não registrou | Membros de grupos de bater ponto ou check-in |
| Alguém registrou algo no seu nome | O membro marcado |
| Alguém contestou seu registro | Autor do registro |
| Faltam 24 horas para o fechamento | Todos os membros |
| Resultado do período | Todos os membros |
| Alguém entrou no grupo | Todos os membros |

Cada pessoa pode desligar os lembretes por grupo.

## Modelo de dados (Firestore)

```
users/{uid}
  displayName, photoURL, lastGroupId, createdAt

groups/{groupId}
  name, adminID, memberIDs[], members{uid: {userName, photoURL, joinedAt}}, createdAt
  inviteCode                          código revogável (convite, link e QR de entrada)
  status ('active' | 'ended'), currentPeriodId
  challenge {
    preset ('gym' | 'reading' | 'early_bird' | 'late' | 'qr_checkin' | 'phone_down' | 'no_delivery' | 'swear_jar' | 'custom')
    stakes, winnerRule ('most' | 'fewest'), highlight ('winner' | 'loser')
    periodKind ('week' | 'month'), timezone, countedWeekdays[0-6], dailyLimit
    entryMode ('declare' | 'clock_in'), expectedTime '09:00', toleranceMinutes
    timeWindowBefore '08:00' | null, noRecordPolicy ('ignore' | 'count' | 'separate')
    whoCanRecord ('self' | 'anyone'), whoCanDelete ('author_admin' | 'admin'), requiresQR
  }

groups/{groupId}/entries/{entryId}
  periodId, day 'AAAA-MM-DD', createdAt (servidor)
  memberID (de quem é), recordedBy (quem marcou), validatorID (QR) | null
  kind ('occurrence' | 'clock_in' | 'day_off'), isLate (bater ponto), note
  status ('valid' | 'removed' | 'contested' | 'voided'), contestedBy, contestReason

groups/{groupId}/periods/{periodId}
  startsAt, endsAt, closedAt, standings[{uid, count, noRecordDays}], highlightedIDs[]

groups/{groupId}/stats/{ano}
  members{uid: {weeksWon, weeksLost, monthsWon, monthsLost, days}}

inviteCodes/{code}                    só escrito por Cloud Function
  groupId, createdBy, revoked

qrTokens/{token}                      check-in por QR, só escrito por Cloud Function
  groupId, issuerID, expiresAt
```

- A classificação **Agora** é calculada no app a partir dos registros do período.
- Fechamentos, estatísticas, entrada por convite e confirmação de QR rodam em Cloud Functions.
- Toda coleção nova precisa de regra no `firestore.rules` e de teste no emulador.

## O que já temos

Um protótipo para testar a stack. **Não há compromisso de compatibilidade:** o app iOS antigo (Multometro) não será mantido e o código React Native atual pode ser reescrito do zero.

- React Native com **Expo e TypeScript**, para iOS e Android, em `mobile/`.
- Cadastro e login por e-mail com **Firebase Authentication**.
- Lista e criação de grupos no Firestore (modelo antigo `rooms`), tudo em `mobile/App.tsx`.
- `mobile/src/theme/tokens.ts` com a paleta rosa, ainda não usado pelo app.

## Fora do escopo da primeira versão

- Pagamentos, apostas em dinheiro ou Pix.
- Localização (GPS) no bater ponto.
- Disputas entre grupos.
- Chat no grupo (pode entrar depois como mais uma visão ao lado de Ranking).
- Modo escuro (os tokens já preveem).
- Login com Apple ou Google. Se entrar login com Google, a App Store exige também "Entrar com a Apple".
- Versão web.

## Implementação

A ordem de construção, em etapas pequenas com critério de pronto, está no [roadmap](docs/ROADMAP.md).

## Decisões tomadas

- Um grupo, um desafio.
- Público: amigos ou grupos com um objetivo em comum.
- Sem compatibilidade com o app iOS antigo nem com o protótipo React Native.
- Presets em cartões; os menos usados ficam por último.
- Tela inicial é o grupo atual, sem barra de abas: Visão geral (com linha do tempo) e Ranking (Agora, Semanas, Meses, Ano).
- Convite por código, link e QR, revogável.
- Rosa `#ff5fa2` como cor principal. Tema claro primeiro.

## Perguntas em aberto

Até serem respondidas, vale o padrão sugerido.

1. **Contestação.** O app só marca ou existe votação? Sugestão: só marca, e o administrador pode anular.
2. **Registro no nome de outro precisa de confirmação?** Sugestão: não; o marcado é notificado e pode contestar.
3. **Semana de estatística começa na segunda ou no domingo?** Sugestão: segunda a domingo.
