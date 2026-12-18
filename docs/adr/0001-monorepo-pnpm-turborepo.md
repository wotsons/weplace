# ADR 0001: Monorepo com pnpm e Turborepo

- Status: aceita
- Data: 2026-12-17

## Contexto

A v1 tinha app e API em repositórios separados, sem código compartilhado. As regras de validação existiam duas vezes (no app e na API) e divergiam. A v2 terá API, app mobile e web consumindo os mesmos contratos.

## Decisão

Um monorepo com **pnpm workspaces** e **Turborepo**:

- `apps/api`, `apps/mobile` e, na Fase 1, `apps/web`.
- `packages/shared` com os esquemas zod e os tipos dos contratos da API.
- Turborepo orquestra `build`, `lint`, `typecheck` e testes respeitando a ordem de dependência, com cache.

O app mobile ficou fora do workspace pnpm até a Fase 1, porque o Metro (bundler do React Native) pedia configuração específica para o layout de `node_modules` do pnpm. Na Fase 1 ele entrou no workspace: o Expo SDK 58 detecta o monorepo e resolve os pacotes isolados do pnpm sem `metro.config.js` próprio.

## Consequências

- Mudar um contrato quebra a compilação de quem o consome, em vez de quebrar em produção.
- Um só PR muda API e app juntos.
- Custo: a CI precisa instalar o workspace inteiro.
