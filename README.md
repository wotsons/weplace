# WePlace

[![CI](https://github.com/wotsons/weplace/actions/workflows/ci.yml/badge.svg)](https://github.com/wotsons/weplace/actions/workflows/ci.yml)

Plataforma para **encontrar com quem dividir moradia**: pessoas que procuram colegas de apartamento e anúncios de vagas em imóveis que já existem. O foco é estudantes e quem está mudando de cidade.

Começou como TCC (a versão original, com Express, MySQL e Firebase, está na tag [`v1.0.0`](https://github.com/wotsons/weplace/releases/tag/v1.0.0)). Agora está sendo reconstruída como produto, em fases.

## Status: Fase 1 (MVP) em andamento

| Pronto | Em seguida |
|---|---|
| Monorepo com pnpm e Turborepo | **Fase 1:** busca de perfis nos apps, endereço → coordenadas |
| API NestJS + Fastify com PostgreSQL/PostGIS | **Fase 2:** confiança (verificação de identidade e de anúncio, denúncias) |
| Autenticação própria completa | **Fase 3:** grupos e "Modo Casa" (combinados, contas e tarefas da casa) |
| Anúncios com busca por raio, edição e remoção pelo dono | |
| Perfis de quem procura colega, com hábitos de convivência | |
| Web em Next.js com busca e anúncios renderizados no servidor | |
| App Expo na API nova, sem Firebase, com sessão no armazenamento seguro | |
| Testes e2e com Postgres real e CI | |

## Destaques técnicos

**Autenticação própria**, sem serviço terceirizado, seguindo o OWASP ASVS. Detalhes em [docs/security/autenticacao.md](docs/security/autenticacao.md).

- Senhas com **argon2id** (parâmetros da OWASP) e checagem de **senhas vazadas** via Have I Been Pwned por k-anonymity (a senha nunca sai do servidor).
- **Access token JWT de 15 min** assinado com **Ed25519**, com `kid` e chave pública em `/.well-known/jwks.json`.
- **Refresh token opaco com rotação** a cada uso e **detecção de reuso**: um token antigo que reaparece derruba a sessão inteira.
- Web recebe o refresh token só em **cookie httpOnly, SameSite=Strict**; o mobile o recebe no corpo e guarda no armazenamento seguro do aparelho.
- **Sem enumeração de contas**: cadastro, login e "esqueci a senha" respondem igual, e o login leva o mesmo tempo com ou sem conta.
- Códigos de 6 dígitos com **HMAC**, validade curta, uso único e limite de tentativas garantido no banco (inclusive sob concorrência).
- **Bloqueio temporário** após falhas seguidas, **limite por IP**, **trilha de auditoria**, troca de senha que **encerra todas as sessões** e **exclusão de conta** (LGPD).

**Busca geográfica com PostGIS**: coluna `geography(Point)` com índice GiST, raio com `ST_DWithin` e ordenação por distância real.

**Web renderizada no servidor**: a busca e a página de cada anúncio chegam prontas no HTML, com título e descrição para buscadores e para compartilhamento. No navegador, o access token fica só em memória e a sessão é renovada pelo cookie httpOnly.

**App mobile sem Firebase**: o refresh token fica no armazenamento seguro do aparelho (Keychain/Keystore) e só uma renovação acontece por vez, para que duas telas pedindo sessão não disparem a detecção de reuso. Falha de rede ou limite de requisições não desloga; só um token recusado pela API apaga a sessão.

**Validação compartilhada**: os esquemas zod e a formatação de `packages/shared` são usados pela API, pela web e pelo app, com uma regra só.

## Stack

| Camada | Tecnologias |
|---|---|
| API (`apps/api`) | NestJS 12 + Fastify, TypeScript, Prisma 7 (driver `pg`), zod, jose, argon2, pino |
| Banco | PostgreSQL 17 + PostGIS 3.5 |
| Web (`apps/web`) | Next.js 16 (App Router, renderização no servidor), React 19, Tailwind CSS 4 |
| Contratos (`packages/shared`) | Esquemas zod e tipos usados pela API e pelos apps |
| Testes | Vitest, Jest (mobile), Testcontainers (Postgres real em contêiner) |
| Mobile (`apps/mobile`) | Expo SDK 58, React Native 0.88, Expo Router, expo-secure-store, expo-location |
| Infra | Docker Compose, GitHub Actions, Turborepo |

As decisões de arquitetura estão registradas em [docs/adr](docs/adr).

## Como rodar

Pré-requisitos: Node.js 26 (veja `.nvmrc`), pnpm 10 (`corepack enable`) e Docker.

```bash
pnpm install
```

```bash
pnpm db:up
```

```bash
cp apps/api/.env.example apps/api/.env
```

```bash
pnpm --filter @weplace/api keys:generate
```

Cole as três linhas geradas no `apps/api/.env`. Depois aplique as migrações e suba a API:

```bash
pnpm --filter @weplace/api db:deploy
```

```bash
pnpm dev
```

O `pnpm dev` sobe a API em `http://localhost:3000` (documentação interativa em `/docs`) e a web em `http://localhost:3001`. Em desenvolvimento, os e-mails (com os códigos de confirmação) aparecem no log da API.

> No WSL, use `127.0.0.1` no lugar de `localhost` na `DATABASE_URL`.

O app mobile roda à parte, com a API já no ar:

```bash
cp apps/mobile/.env.example apps/mobile/.env
pnpm --filter @weplace/mobile start
```

No emulador Android, aponte `EXPO_PUBLIC_API_URL` para `http://10.0.2.2:3000`; em celular físico, para o IP da sua máquina na rede local.

### Testes

```bash
pnpm test
```

```bash
pnpm test:e2e
```

Os testes e2e sobem um PostgreSQL + PostGIS descartável no Docker, aplicam as migrações reais e testam a API de ponta a ponta: cadastro, confirmação, login, rotação e reuso de refresh token, redefinição de senha, exclusão de conta e anúncios com busca por raio.

## API

| Método | Rota | Descrição |
|---|---|---|
| POST | `/auth/register` | Cadastro (a conta nasce sem e-mail confirmado) |
| POST | `/auth/email/verify` | Confirma o e-mail com código + senha e abre a sessão |
| POST | `/auth/email/resend` | Reenvia o código |
| POST | `/auth/login` | Login |
| POST | `/auth/refresh` | Troca o refresh token (rotação) |
| POST | `/auth/logout` | Encerra a sessão atual |
| POST | `/auth/logout-all` | Encerra todas as sessões |
| GET | `/auth/sessions` | Lista as sessões ativas |
| POST | `/auth/password/forgot` | Envia código de redefinição |
| POST | `/auth/password/reset` | Redefine a senha e encerra as sessões |
| GET | `/me` | Dados do usuário logado |
| DELETE | `/me` | Exclui a conta (pede a senha) |
| POST | `/listings` | Cria um anúncio (logado) |
| GET | `/listings` | Lista com filtros: `city`, `maxPriceCents`, `lat` + `lng` + `radiusKm`, paginação |
| GET | `/listings/:id` | Detalhe do anúncio |
| PATCH | `/listings/:id` | Edita o anúncio (só o dono) |
| DELETE | `/listings/:id` | Remove o anúncio (só o dono) |
| PUT | `/me/profile` | Cria ou atualiza o perfil de quem procura colega |
| GET | `/me/profile` | Lê o próprio perfil |
| DELETE | `/me/profile` | Remove o próprio perfil |
| GET | `/profiles` | Busca perfis ativos (logado): `city`, `minBudgetCents`, `lat` + `lng` + `radiusKm` |
| GET | `/profiles/:userId` | Perfil público, sem e-mail (logado) |
| GET | `/.well-known/jwks.json` | Chave pública dos access tokens |
| GET | `/health` | Saúde da API e do banco |

## Estrutura

```
.
├── apps/
│   ├── api/                 # API NestJS
│   │   ├── prisma/          # schema e migrações (SQL versionado)
│   │   ├── src/
│   │   │   ├── auth/        # autenticação própria
│   │   │   ├── listings/    # anúncios + PostGIS
│   │   │   ├── users/       # /me
│   │   │   └── config/      # variáveis de ambiente validadas com zod
│   │   └── test/            # testes e2e (Testcontainers)
│   ├── web/                 # Next.js
│   └── mobile/              # app Expo (Expo Router)
├── packages/
│   └── shared/              # esquemas zod e tipos compartilhados
├── docs/
│   ├── adr/                 # decisões de arquitetura
│   └── security/            # checklist de autenticação
└── backend/                 # API da v1 (Express + MySQL), mantida como referência
```

## Autor

**Wotson Sula** · [github.com/wotsons](https://github.com/wotsons)
