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

O app mobile fica fora do workspace pnpm até a Fase 1, porque o Metro (bundler do React Native) exige configuração específica para o layout de `node_modules` do pnpm. Ele continua com npm até lá.

## Consequências

- Mudar um contrato quebra a compilação de quem o consome, em vez de quebrar em produção.
- Um só PR muda API e app juntos.
- Custo: a CI precisa instalar o workspace inteiro, e o Metro vai pedir configuração na Fase 1.
