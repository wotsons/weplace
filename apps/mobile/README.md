# WePlace — App (Expo)

App Android e iOS do WePlace, feito com Expo SDK 58 e Expo Router, consumindo a API de `apps/api`. A documentação completa está no [README da raiz](../../README.md).

## Rodando

Com a API no ar (`pnpm dev` na raiz):

```bash
cp .env.example .env
pnpm start
```

## Variáveis de ambiente

| Variável | Descrição |
|---|---|
| `EXPO_PUBLIC_API_URL` | URL da API. Emulador Android: `http://10.0.2.2:3000`; celular físico: o IP da sua máquina |

## Estrutura

- `src/app`: telas (Expo Router). Abas de vagas, anunciar e conta; detalhe do anúncio; entrar e criar conta.
- `src/lib/session.ts`: renovação de sessão com rotação do refresh token, uma por vez.
- `src/lib/token-store.ts`: refresh token no expo-secure-store (Keychain no iOS, Keystore no Android).
