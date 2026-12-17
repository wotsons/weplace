# ADR 0003: Autenticação própria no lugar do Firebase Auth

- Status: aceita
- Data: 2026-12-17

## Contexto

A v1 usava Firebase Auth, mas a API não verificava a identidade: qualquer cliente editava qualquer anúncio. Com o banco migrando para o PostgreSQL, manter o Firebase só para login traria um segundo sistema de usuários para sincronizar.

As opções avaliadas foram: Firebase Auth, provedores gerenciados (Auth0, Clerk, Supabase Auth), bibliotecas como Better Auth e implementação própria.

## Decisão

**Autenticação própria** na API. Os primitivos de criptografia vêm de bibliotecas consolidadas (`argon2`, `jose`, `node:crypto`); o que é implementado aqui é o fluxo.

- Access token JWT curto (15 min), Ed25519, com `kid` e JWKS público.
- Refresh token opaco, guardado como hash, com rotação e detecção de reuso por família.
- Códigos de verificação com HMAC, expiração, uso único e limite de tentativas.

O desenho completo e o checklist de segurança estão em [docs/security/autenticacao.md](../security/autenticacao.md).

## Consequências

- Um único dono dos dados do usuário, no mesmo banco e nas mesmas transações.
- Sem custo por usuário ativo e sem dependência de fornecedor.
- A responsabilidade pela segurança é do projeto. Isso é mitigado com o checklist baseado no OWASP ASVS e com testes e2e para cada propriedade de segurança (reuso de token, enumeração, bloqueio, revogação).
- Login social (Google e Apple) entra numa fase posterior, via OpenID Connect com PKCE.
