# WePlace

Aplicativo de **moradia compartilhada**: usuários cadastram anúncios de imóveis (quartos, vagas, preço, preferência de gênero) e outros usuários buscam e filtram as ofertas. Projeto de TCC, construído como aplicação fullstack com app mobile/web e API própria.

<!-- Adicione screenshots ou um GIF do app em docs/ e referencie aqui. -->

## Funcionalidades

- **Autenticação** com e-mail e senha (Firebase Auth), com sessão persistida no dispositivo
- **Perfil do usuário**: editar nome e telefone, trocar senha, sair
- **Anúncios**: criar, listar e editar imóveis, com upload de foto (a API também expõe a exclusão)
- **Busca e filtros**: texto (endereço ou cidade), preço máximo, preferência de gênero, quartos, banheiros e garagem
- **Validação de entrada** na API, com respostas `400`/`404` consistentes

## Stack

| Camada | Tecnologias |
|---|---|
| App (`frontend/`) | React Native 0.88, React 19, Expo SDK 58, Expo Router, React Navigation 7, TypeScript/JavaScript, React Native Paper, Axios |
| Serviços de nuvem | Firebase Authentication, Firestore (dados do usuário), Firebase Storage (imagens) |
| API (`backend/`) | Node.js, Express, mysql2 |
| Banco | MySQL 8 |

## Arquitetura

```
┌──────────────┐   HTTP (REST)   ┌──────────────┐        ┌─────────┐
│  App Expo    │ ──────────────► │ API Express  │ ─────► │  MySQL  │
│ (mobile/web) │                 │  /places     │        │ places  │
└──────┬───────┘                 └──────────────┘        └─────────┘
       │ SDK
       ▼
┌────────────────────────────────────────┐
│ Firebase: Auth · Firestore · Storage   │
└────────────────────────────────────────┘
```

- Os **anúncios** ficam no MySQL e são acessados pela API REST.
- Os **dados do usuário** ficam no Firestore e as **imagens** no Storage; o app conversa direto com o Firebase.
- A API segue o padrão **MVC** em camadas: `routes` → `middlewares` (validação) → `controllers` → `models`.

### API

| Método | Rota | Descrição |
|---|---|---|
| GET | `/health` | Verifica se a API está no ar |
| GET | `/places` | Lista os anúncios |
| POST | `/places` | Cria um anúncio (`201`) |
| PUT | `/places/:id` | Atualiza um anúncio (`404` se não existir) |
| DELETE | `/places/:id` | Remove um anúncio (`404` se não existir) |

## Como rodar

Pré-requisitos: Node.js 18+, Docker (ou um MySQL 8 local) e um projeto no [Firebase](https://console.firebase.google.com) com Auth (e-mail/senha), Firestore e Storage habilitados.

### 1. Banco de dados

```bash
docker compose up -d
```

Isso sobe o MySQL e executa `backend/init.sql` (schema e dados de exemplo). Sem Docker, rode esse arquivo no seu MySQL.

### 2. Backend

```bash
cd backend
cp .env.example .env
npm install
npm run dev
```

A API sobe em `http://localhost:3333`.

> O `.env.example` já traz `MYSQL_ALLOW_PUBLIC_KEY_RETRIEVAL=true`, necessário para falar com o MySQL 8 do Docker sem TLS (o `mysql2` 3.x bloqueia isso por padrão). **Em produção use `MYSQL_SSL=true`** e remova essa opção.

### 3. Frontend

```bash
cd frontend
cp .env.example .env   # preencha com as chaves do seu projeto Firebase
npm install
npx expo start
```

Em um celular físico, defina `EXPO_PUBLIC_API_URL` com o IP da sua máquina na rede local (por exemplo `http://192.168.0.10:3333`). Use `w` no terminal do Expo para abrir a versão web.

## Estrutura

```
.
├── backend/
│   ├── init.sql              # schema e dados de exemplo
│   └── src/
│       ├── routes/           # definição das rotas
│       ├── middlewares/      # validação de entrada
│       ├── controllers/      # camada HTTP
│       ├── models/           # acesso ao MySQL
│       └── config/           # conexão com o banco
├── frontend/
│   ├── app/                  # rotas do Expo Router
│   ├── screens/              # telas (Start, Home, NewAdScreen, AccountManager)
│   ├── navigation/           # navegação por abas
│   ├── components/           # componentes reutilizáveis
│   ├── context/              # UserContext (estado de autenticação)
│   └── services/             # api, auth, firestore e storage
└── docker-compose.yml
```

## Limitações conhecidas e próximos passos

- A API **ainda não autentica** as requisições: qualquer cliente pode editar ou apagar qualquer anúncio. O próximo passo é verificar o ID token do Firebase na API (`firebase-admin`) e checar se o `id_user` do anúncio pertence ao usuário autenticado.
- A listagem (`GET /places`) retorna todos os registros; falta paginação e filtros no servidor (hoje a filtragem é feita no app).
- Não há testes automatizados.
- Falta publicar o deploy (API e versão web).

## Autor

**Wotson Sula** · [github.com/wotsons](https://github.com/wotsons)
