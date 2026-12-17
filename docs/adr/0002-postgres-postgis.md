# ADR 0002: PostgreSQL com PostGIS no lugar de MySQL + Firestore

- Status: aceita
- Data: 2026-12-17

## Contexto

Na v1 os anúncios ficavam no MySQL e os dados do usuário no Firestore. Isso impedia relacionar anúncio e dono numa consulta e deixava a busca por localização (a principal do produto: "vagas perto da minha faculdade") sem suporte no banco. A filtragem era feita no app, sobre a lista inteira.

## Decisão

Um único **PostgreSQL 17 com PostGIS**, acessado pela API via **Prisma 7** com o driver `pg`.

- Localização em `geography(Point, 4326)` com índice **GiST**. A busca usa `ST_DWithin` (usa o índice) e ordena por `ST_Distance`, em metros reais.
- Como o Prisma não modela tipos do PostGIS, essa coluna é lida e escrita com SQL parametrizado (`$queryRaw` com template), nunca concatenado.
- Migrações em SQL versionado. Regras que o Prisma não expressa (extensão, índice GiST, `CHECK`) ficam na própria migração.
- Testes e2e rodam contra o mesmo PostGIS em contêiner (Testcontainers), não contra mocks ou SQLite.

## Alternativas

- **MySQL 8 com tipos espaciais**: funciona para pontos, mas o ecossistema geográfico (funções, índices, ferramentas) é bem menor.
- **Manter o Firestore**: consultas geográficas exigiriam geohash manual e não haveria transações relacionais.

## Consequências

- Integridade referencial e transações entre usuário, sessões e anúncios.
- Uma parte das consultas é SQL escrito à mão, coberta por testes e2e.
