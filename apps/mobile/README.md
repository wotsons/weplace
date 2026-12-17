# WePlace — App (Expo)

App mobile/web do WePlace, feito com Expo e Expo Router. A documentação completa (arquitetura, API e como rodar o projeto inteiro) está no [README da raiz](../README.md).

## Rodando

```bash
cp .env.example .env   # preencha com as chaves do Firebase e a URL da API
npm install
npx expo start
```

## Variáveis de ambiente

| Variável | Descrição |
|---|---|
| `EXPO_PUBLIC_API_URL` | URL do backend (em celular físico, o IP da sua máquina) |
| `EXPO_PUBLIC_FIREBASE_*` | Configuração do app web do Firebase |
