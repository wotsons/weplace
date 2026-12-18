# Autenticação: desenho e checklist de segurança

Referência: [OWASP ASVS 5.0](https://owasp.org/www-project-application-security-verification-standard/), capítulos de autenticação, sessão e tokens. A coluna "Teste" aponta onde a propriedade é verificada automaticamente.

## Fluxos

```
cadastro ──► código por e-mail ──► confirmar (código + senha) ──► sessão
login ──► access token (15 min) + refresh token (30 dias)
refresh ──► novo par; o refresh antigo fica marcado como trocado
reuso de um refresh já trocado ──► família inteira revogada + evento de auditoria
```

## Senhas

| Controle | Como | Teste |
|---|---|---|
| Hash forte | argon2id, 19 MiB, 2 iterações (mínimo da OWASP) | — |
| Tamanho | 12 a 128 caracteres, sem regras de composição | `auth.e2e-spec.ts` (validação) |
| Senhas vazadas | Have I Been Pwned por k-anonymity: só 5 caracteres do SHA-1 saem do servidor; falha aberta se o serviço cair | — |
| Troca encerra sessões | Redefinir a senha revoga todos os refresh tokens | `redefinição de senha` |
| Senha vazada na redefinição | Checada antes de consumir o código, que continua válido para outra tentativa | `recusa sem gastar o código` |

## Tokens e sessão

| Controle | Como | Teste |
|---|---|---|
| Access token curto | JWT Ed25519, 15 min, valida `iss`, `aud`, `exp` e algoritmo fixo | `rejeita token adulterado` |
| Rotação de chave | `kid` no cabeçalho e chave pública em `/.well-known/jwks.json` | — |
| Refresh opaco | 256 bits aleatórios; o banco guarda só o SHA-256 | — |
| Rotação | Cada uso gera um novo token; troca condicional evita corrida entre dois refresh simultâneos | `rotaciona a cada uso` |
| Detecção de reuso | Token já trocado que reaparece revoga a família e registra `REFRESH_REUSE_DETECTED` | `detecta reuso` |
| Web | Refresh só em cookie `httpOnly`, `Secure`, `SameSite=Strict`, `Path=/auth`; nunca no corpo | `cookie httpOnly` |
| Mobile | Refresh no corpo, guardado no armazenamento seguro do aparelho (expo-secure-store); uma renovação por vez; só 400/401/403 apagam o token | `createRefresher` (Jest) |
| Logout | Revoga a família; `logout-all` revoga todas | `logout encerra a sessão` |

## Códigos de verificação

| Controle | Como | Teste |
|---|---|---|
| Armazenamento | HMAC-SHA256 com segredo do servidor (6 dígitos são fáceis de quebrar offline sem segredo) | — |
| Validade e uso único | 10 min; consumido de forma atômica; emitir outro invalida os anteriores | — |
| Força bruta | Máximo de 5 tentativas, contadas no banco antes da comparação | `limite de tentativas` |
| Reemissão | Teto de 3 códigos por hora e 10 por dia por conta: pedir outro código não zera as tentativas nem permite lotar a caixa de e-mail | `limita quantos códigos` |
| Comparação | Tempo constante (`timingSafeEqual`) | `crypto.util.spec.ts` |
| Tomada de conta antes do cadastro | Confirmar exige código **e** senha; um cadastro feito por terceiros com o e-mail de outra pessoa nunca vira conta acessível a eles | `exige a senha junto com o código` |

## Abuso e enumeração

| Controle | Como | Teste |
|---|---|---|
| Enumeração | Cadastro e "esqueci a senha" respondem igual; login tem mensagem única | `sem enumeração`, `mensagem genérica` |
| Tempo de resposta | O login roda o argon2 mesmo sem conta (hash fictício); o cadastro consulta o HIBP e calcula o argon2 antes de procurar a conta | `recusa no cadastro, exista a conta ou não` |
| Bloqueio por conta | 10 falhas em 15 min bloqueiam o login temporariamente. Durante o bloqueio a resposta é idêntica à de senha errada (um 429 revelaria a conta), e redefinir a senha libera na hora | `bloqueia a conta sem revelar` |
| Limite por IP | `@nestjs/throttler` mais rígido nas rotas `/auth` | — |
| IP real | `trustProxy` desligado por padrão, para não aceitar `X-Forwarded-For` forjado | — |

## Auditoria, logs e privacidade

| Controle | Como | Teste |
|---|---|---|
| Trilha de auditoria | Cadastro, login (sucesso e falha), reuso, logout, redefinição e exclusão, com IP e user agent | `detecta reuso` |
| Logs sem segredos | `Authorization`, `Cookie` e `Set-Cookie` mascarados no pino | — |
| Exclusão de conta (LGPD) | `DELETE /me` com a senha; apaga usuário, sessões, códigos e anúncios; eventos de auditoria ficam sem vínculo | `exclusão de conta` |
| Configuração | Variáveis validadas com zod no início; a API não sobe com segredo ausente ou fraco | `env.spec.ts` |

## Pendências conhecidas

- O "esqueci a senha" ainda grava o código e envia o e-mail dentro da requisição quando a conta existe: a diferença de tempo é pequena (alguns ms de banco), mas o provedor de e-mail real precisa entrar por fila (BullMQ) para não ampliá-la.
- Access tokens já emitidos continuam válidos por até 15 min depois de redefinir a senha, sair de todas as sessões ou excluir a conta.
- Provedor de e-mail real (hoje o e-mail vai para o log em desenvolvimento e é descartado em produção).
- Limite por IP em memória: com várias instâncias, mover para Redis.
- Login social (Google e Apple via OpenID Connect com PKCE) e verificação por telefone.
- Autenticação em dois fatores (TOTP) para contas com anúncios.
