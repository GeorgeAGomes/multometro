<p align="center">
    <a href="https://github.com/AnTonhoLAB/multometro/releases" target="_blank"><img src="https://img.shields.io/github/tag/AnTonhoLAB/multometro.svg?label=current&color=blue" alt="Build Status" /></a>
    <img src="https://github.com/AnTonhoLAB/multometro/actions/workflows/Tests.yml/badge.svg" alt="building" />
    <br />
    <a href="https://codecov.io/github/AnTonhoLAB/multometro?branch=master" alt="codecov.io" title="Codecov"><img src="https://codecov.io/github/AnTonhoLAB/multometro/coverage.svg?branch=master" /></a>
    <a href="https://codebeat.co/projects/github-com-antonholab-multometro-master"><img alt="codebeat badge" src="https://codebeat.co/badges/af4cabc8-3cf6-48da-aa2a-1b718279f6d4" /></a>
</p>

# Challenge Club

O Challenge Club é um jogo de grupo para disputar hábitos, frequência e pontualidade. Cada grupo tem um desafio: a turma escolhe um preset, combina o que vale o resultado, registra no dia a dia e acompanha o ranking.

## Documentação

| Documento | Para quê |
| --- | --- |
| [PROPOSTA.md](PROPOSTA.md) | O que o app faz, regras de negócio e modelo de dados. |
| [docs/ROADMAP.md](docs/ROADMAP.md) | Ordem de implementação em tarefas pequenas. |
| [docs/LAYOUT.md](docs/LAYOUT.md) | Telas e navegação. |
| [docs/DESIGN_SYSTEM.md](docs/DESIGN_SYSTEM.md) | Cores, tipografia e componentes. |
| [AGENTS.md](AGENTS.md) | Como trabalhar no repositório, para pessoas e IAs. |

## React Native

A migração para Expo e TypeScript está em [`mobile/`](mobile/).
O app já permite cadastrar uma conta, entrar, criar grupos e listar os grupos dos quais você participa.
Veja [como rodar o app React Native](mobile/README.md).

## Projeto iOS

O app começou como Multometro, um projeto de estágio supervisionado de George Gomes na QI Faculdade e Escola Técnica. A base em Swift e UIKit já tem telas de cadastro, grupos e regras de penalidade. O acompanhamento mensal e o fechamento dos combinados ainda precisam ser implementados.

## Configurar o Firebase

O app requer iOS 15 ou superior e usa Firebase Authentication para contas,
Cloud Firestore para grupos e Cloud Storage para fotos opcionais de perfil.

1. No Firebase Console, registre um app iOS com o bundle ID `com.antonholab.challengeclub`.
2. Ative **E-mail/senha** em Authentication e crie um banco **Cloud Firestore**.
3. Publique as regras do Firestore no projeto escolhido com
   `firebase deploy --only firestore:rules --project ID_DO_PROJETO`.
4. Se quiser habilitar fotos de perfil, configure o bucket do Cloud Storage
   no plano Blaze e publique `storage.rules` com
   `firebase deploy --only storage --project ID_DO_PROJETO`.
5. Baixe o `GoogleService-Info.plist` do app iOS. Rode `pod install` e abra
   `Multometro.xcworkspace`. Adicione o plist ao grupo Supp no Xcode,
   com o target **Multometro** marcado, para incluí-lo no bundle.
   O arquivo de configuração local é ignorado pelo Git.

O código do QR dá acesso ao grupo a quem o receber. Os grupos só aparecem
na lista de quem já é membro. Contas e dados do Heroku exigem uma migração
separada a partir de uma exportação do serviço antigo.
