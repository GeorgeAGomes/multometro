<p align="center">
    <a href="https://github.com/AnTonhoLAB/multometro/releases" target="_blank"><img src="https://img.shields.io/github/tag/AnTonhoLAB/multometro.svg?label=current&color=blue" alt="Build Status" /></a>
    <img src="https://github.com/AnTonhoLAB/multometro/actions/workflows/Tests.yml/badge.svg" alt="building" />
    <br />
    <a href="https://codecov.io/github/AnTonhoLAB/multometro?branch=master" alt="codecov.io" title="Codecov"><img src="https://codecov.io/github/AnTonhoLAB/multometro/coverage.svg?branch=master" /></a>
    <a href="https://codebeat.co/projects/github-com-antonholab-multometro-master"><img alt="codebeat badge" src="https://codebeat.co/badges/af4cabc8-3cf6-48da-aa2a-1b718279f6d4" /></a>
</p>

# Late Club

**Quem mais atrasa paga a próxima.**

O Late Club é um app para grupos de amigos acompanharem quem mais se atrasa. A ideia é que o grupo combine um prêmio de antemão, como uma Coca, e registre os atrasos de cada participante. No fim do mês, quem acumulou mais atrasos paga o combinado para a turma.

## Projeto iOS

O app começou como Multometro, um projeto de estágio supervisionado de George Gomes na QI Faculdade e Escola Técnica. A base em Swift e UIKit já tem telas de cadastro, grupos e regras de penalidade. O ranking mensal de atrasos e o prêmio combinado fazem parte da proposta do Late Club e ainda precisam ser implementados.

## Configurar o Firebase

O app requer iOS 15 ou superior e usa Firebase Authentication para contas,
Cloud Firestore para grupos e Cloud Storage para fotos opcionais de perfil.

1. No Firebase Console, registre um app iOS com o bundle ID `com.crowcode.MultometroApp`.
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
