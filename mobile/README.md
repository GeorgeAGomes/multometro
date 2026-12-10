# Challenge Club em React Native

App em Expo e TypeScript. A tela de boas-vindas abre Entrar ou Criar conta. O app usa Firebase Auth
para entrar, cadastrar, sair e pedir um link de recuperação de senha por e-mail.

## Firebase de produção

1. Registre um app **Web** no projeto Firebase do Challenge Club.
2. Copie `.env.example` para `.env` e preencha os quatro campos com a
   configuração do Firebase Web.
3. Confirme que o login com e-mail e senha e as
   [regras do Firestore](../firestore.rules) estão ativos.
4. Na pasta `mobile`, rode `pnpm install` e `pnpm start`.
   Use `i` ou `a` para abrir no simulador iOS ou no emulador Android.

O projeto usa Node 24 e pnpm 11. Para validar TypeScript, rode
`pnpm typecheck`.

Em desenvolvimento, toque em **Catálogo de componentes** na tela inicial
para abrir `/_catalogo` e conferir os estados do design system.


## Firebase local

Use Node 24, pnpm 11 e Java 21 ou superior no terminal. A Function tem
runtime de deploy Node 22 e também roda no emulador com o Node local.

Na pasta `mobile`, instale as dependências das duas partes e suba os
emuladores em um terminal:

```sh
pnpm install
pnpm --dir ../functions install
pnpm emulators
```

Em outro terminal, ainda em `mobile`, confira o cadastro local, uma consulta
ao Firestore autenticada e uma chamada à Function:

```sh
pnpm emulators:check
```

Para abrir o app Expo usando os emuladores:

```sh
EXPO_PUBLIC_FIREBASE_USE_EMULATORS=true pnpm start
```

O projeto local é `demo-challenge-club`. Auth usa a porta 9099, Firestore a
8080 e Functions a 5001. O simulador iOS usa `127.0.0.1` e o emulador Android
usa `10.0.2.2`. Os três serviços ficam no computador. A variável de emulação
só tem efeito em desenvolvimento, e os quatro campos do Firebase de produção
continuam no `.env`.

## Testes das regras

Com Java 21 disponível, rode `pnpm test:rules` em `mobile`. O comando sobe e
encerra um Firestore isolado na porta 8087 para o projeto
`demo-challenge-club-rules`. O GitHub Actions executa esse teste e o typecheck
após pushes na branch principal (`master`).

Para testar a emissão e renovação de convites, instale também as dependências
de `functions` e rode `pnpm test:invites`. A suíte usa Auth, Firestore e
Functions locais, com o mesmo projeto isolado dos testes de regras. Rode
uma suíte por vez, pois ambas usam a porta 8087 do Firestore de teste.
