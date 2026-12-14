# GruFood

**O cardápio de Guarulhos: onde comer, do centro aos Pimentas.**

🔗 **Acesse:** [appnovo-8e919.web.app](https://appnovo-8e919.web.app/)

<p>
  <img width="200" alt="Login" src="https://github.com/user-attachments/assets/ad355416-1ac9-4591-bb98-f0c62de5fc11" />
  <img width="200" alt="Explorar" src="https://github.com/user-attachments/assets/13fbff91-381a-4b41-964c-27945b99df96" />
  <img width="200" alt="Comunidade" src="https://github.com/user-attachments/assets/3e2d836e-3ea7-44f1-8b05-305eb666c784" />
  <img width="200" alt="Sobre" src="https://github.com/user-attachments/assets/94e1905f-8c59-4ebd-8610-ed6b69180090" />
</p>

O GruFood é um app web/mobile para descobrir restaurantes e lanchonetes de Guarulhos/SP e indicar os seus lugares favoritos para outras pessoas.

> 🎓 **Origem do projeto:** o GruFood nasceu em 2022 como projeto da faculdade de Análise e Desenvolvimento de Sistemas (IFSP Guarulhos), feito com Ionic 5, Angular 12 e Firebase. Em 2026 ele foi **repaginado**: atualizei a stack, redesenhei a interface, adicionei dados reais da cidade e corrigi as falhas de segurança da versão original.

## ✨ Funcionalidades

- **Explorar:** lista os restaurantes e lanchonetes de Guarulhos mapeados no OpenStreetMap, com busca por nome, comida ou rua (sem precisar de acento), filtros por tipo de comida e link para abrir o lugar no mapa.
- **Comunidade:** pessoas logadas indicam lugares com tipo, descrição, endereço e preço médio. Só quem indicou pode editar ou excluir.
- **Conta:** cadastro e login com e-mail e senha, com validação dos campos e mensagens de erro claras.
- **Sobre:** como o app funciona e dados da conta.

## 🛠️ Tecnologias

| Camada | O que foi usado |
|---|---|
| Front-end | Angular 22 (standalone components, signals, nova sintaxe de controle de fluxo `@if`/`@for`, `OnPush`) |
| UI / Mobile | Ionic 9, Capacitor 9, Ionicons |
| Back-end (BaaS) | Firebase 13: Authentication, Cloud Firestore e Hosting |
| Dados abertos | OpenStreetMap via Overpass API |
| Tipografia | Bricolage Grotesque e DM Sans (Fontsource) |
| Qualidade | TypeScript, ESLint (angular-eslint), Prettier, Vitest |

## 🔒 Segurança

A versão original tinha problemas comuns em projetos de faculdade, que foram corrigidos na repaginação:

- **Senha só no Firebase Auth.** A versão antiga também gravava a senha no Firestore. Agora o perfil do usuário guarda apenas `uid`, `name` e `email`.
- **Regras do Firestore** ([`firestore.rules`](firestore.rules)):
  - cada usuário só lê e altera o próprio perfil, e as regras recusam qualquer campo extra (como uma senha);
  - indicações só podem ser lidas por quem está logado e só podem ser editadas ou excluídas por quem as criou;
  - os dados são validados no servidor: tipos permitidos, tamanho dos textos e faixa de preço;
  - qualquer outra coleção fica fechada.
- **Rotas protegidas** com guards (`authGuard` / `guestGuard`). Elas controlam só a navegação: quem protege os dados de verdade são as regras do Firestore.
- **Cabeçalhos de segurança no Hosting** ([`firebase.json`](firebase.json)): CSP com `frame-ancestors 'none'`, `X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy` e HSTS.

> A configuração do Firebase em `src/environments/environment.ts` é pública por natureza em apps web. A proteção dos dados é feita pelas regras do Firestore, não pelo sigilo dessa chave.

## 🗺️ Dados dos lugares

A lista da aba Explorar vem do **OpenStreetMap**. O script [`scripts/update-places.mjs`](scripts/update-places.mjs) consulta a Overpass API (com espelhos de reserva) e salva um retrato da cidade em `public/data/places-guarulhos.json`. Assim o app carrega rápido e não depende de uma API externa estar no ar para funcionar.

Dados © [colaboradores do OpenStreetMap](https://www.openstreetmap.org/copyright), licença ODbL.

## 🚀 Como rodar

```bash
npm install
npm start               # servidor de desenvolvimento
npm run build           # build de produção (pasta www)
npm run lint            # ESLint
npm test                # testes com Vitest
npm run update:places   # atualiza a lista de lugares do OpenStreetMap
```

Para publicar no Firebase (Hosting + regras do Firestore):

```bash
firebase deploy --only hosting,firestore:rules
```

## 📁 Estrutura

```
src/app/
├── core/       # serviços (auth, restaurantes, lugares, toasts), guards e Firebase
└── pages/      # explorar, comunidade, formulário, sobre, login e cadastro
scripts/        # atualização dos dados do OpenStreetMap
firestore.rules # regras de segurança do banco
```

## 👤 Autor

Desenvolvido por **Elivan Ferreira**, Desenvolvedor Front-end com foco em UI/UX.
[LinkedIn](https://www.linkedin.com/in/elivan-junior/) · [GitHub](https://github.com/juniorfs02)
