# Teste de carga (k6)

Mede se o site continua respondendo com **200 sessões simultâneas**. O teste é
**somente leitura**: nenhuma Server Action de escrita é executada e nenhum dado é
alterado.

## O que é coberto

- Rotas dinâmicas renderizadas no servidor: `/login`, `/dashboard`, `/agenda` e
  `/api/health`.
- Sessões reais de companhia, visitante e coordenação, reutilizadas via cookie.
- O middleware (refresh/guard), o render no servidor e as queries no Supabase.
- Mix por VU: **60% companhia, 25% visitante, 15% coordenação**.

## O que não é coberto

- Assets estáticos (servidos pela CDN da Vercel).
- Server Actions de escrita, exportação de PDF e navegação client-side após a
  hidratação.
- Latência real de cada usuário: o k6 roda de uma única máquina/IP, então os
  limites por IP do Supabase aparecem concentrados.

## Pré-requisitos

- Docker **ou** k6 instalado (`brew install k6`).
- Um arquivo `.env.load.local` na raiz do repositório (já ignorado pelo Git por
  `.env*.local`).

## 1. Capturar as sessões (uma vez)

Faça login no ambiente alvo e copie o header `Cookie` da requisição do documento:

1. Abra o DevTools → aba **Network**.
2. Entre com a sessão desejada (companhia, visitante ou coordenação).
3. Clique na requisição do documento (a primeira, `dashboard` ou `login`).
4. Em **Request Headers**, copie o valor completo de `Cookie`.

| Variável | Sessão | Validade |
|---|---|---|
| `COMPANY_COOKIE` | companhia (inclui `fsy_company_session=...`) | 30 dias |
| `GUEST_COOKIE` | visitante (inclui `fsy_guest_session=...`) | 7 dias |
| `LEADERSHIP_COOKIES` | coordenação (todos os `sb-<ref>-auth-token*`) | access token ~1 h |

> Cookies são credenciais. Não cole em issues, prints ou commits. O arquivo
> `.env.load.local` não é versionado.

## 2. Configurar `.env.load.local`

```bash
cp scripts/load/.env.load.example .env.load.local
```

```dotenv
BASE_URL=http://localhost:3000
COMPANY_COOKIE=fsy_company_session=eyJ...
GUEST_COOKIE=fsy_guest_session=eyJ...
LEADERSHIP_COOKIES=sb-abc-auth-token.0=...;sb-abc-auth-token.1=...
COMPANY_PASSWORD=senha-da-companhia-de-teste
# COMPANY_ID=uuid-da-companhia   # opcional; por padrão é lido do HTML
```

Regras: uma variável por linha, sem aspas, sem espaço depois do `;` nos cookies.

## 3. Rodar

### Ambiente local (build de produção)

```bash
npm ci
npm run build
npm run start
```

Em outro terminal:

```bash
docker run --rm -i \
  --user "$(id -u):$(id -g)" \
  --env-file .env.load.local \
  -v "$PWD/scripts/load:/scripts" \
  -w /scripts \
  -e BASE_URL=http://host.docker.internal:3000 \
  grafana/k6 run smoke.js
```

No Linux, adicione `--add-host=host.docker.internal:host-gateway`.

### Atalho com k6 instalado (`run.sh`)

O helper carrega `../../.env.load.local`, confere as sessões exigidas pelo
cenário e grava o resumo em `results/`:

```bash
./scripts/load/run.sh smoke
./scripts/load/run.sh steady
./scripts/load/run.sh spike
./scripts/load/run.sh login
```

Flags extras vão direto para o k6, por exemplo
`./scripts/load/run.sh steady --no-thresholds`. Para testar outra sessão no
smoke: `PERSONA=guest ./scripts/load/run.sh smoke`.

Alvo remoto exige confirmação explícita, para não disparar carga em produção por
acidente:

```bash
CONFIRM_PROD=1 BASE_URL=https://SEU-DOMINIO ./scripts/load/run.sh steady
```

### Preview ou produção

```bash
docker run --rm -i \
  --user "$(id -u):$(id -g)" \
  --env-file .env.load.local \
  -v "$PWD/scripts/load:/scripts" \
  -w /scripts \
  -e BASE_URL=https://SEU-DOMINIO \
  grafana/k6 run steady.js
```

Ao rodar dentro do Docker, `BASE_URL` do arquivo de env aponta para
`localhost`, que dentro do container é o próprio container. Por isso o
`-e BASE_URL=...` explícito acima.

## Cenários

| Arquivo | Carga | Duração | Para quê |
|---|---|---|---|
| `smoke.js` | 1 VU, 1 iteração | ~5 s | Validar URL, cookies e rotas antes de tudo |
| `steady.js` | 0→200 VUs, 5 min em 200 | 10 min | **Teste principal** (200 pessoas navegando) |
| `spike.js` | 0→300 VUs em 30 s | 2 min | Teto de concorrência / cold start (diagnóstico) |
| `login.js` | 10 logins/min | 5 min | Custo do bcrypt + leitura no login de companhia |

`smoke.js` usa `PERSONA=company` por padrão; use `PERSONA=guest` ou
`PERSONA=leadership` para testar outra sessão. Para calibrar o login:
`LOGIN_RATE=5 LOGIN_DURATION=10m` (limites em requests por minuto e duração).

### Baseline

O primeiro `steady.js` é a linha de base. Para rodar sem reprovar thresholds
enquanto calibra:

```bash
k6 run --no-thresholds steady.js
```

Depois copie os números em `docs/perf/load-test-report.md` e ajuste os alvos se
necessário.

## Como ler o resultado

| Sinal | Significado |
|---|---|
| Exit code `0` | Todos os thresholds passaram |
| Exit code `99` | Threshold reprovado (veja a tabela final) |
| Exit code `107` | Erro de script/init (ex.: cookie ausente) |
| `checks` < 100% | Sessão rejeitada (3xx para `/login`) ou status ≠ 200 |
| `http_req_failed` > 0 | 5xx/timeout/erro de rede |
| `p(95)`/`p(99)` | Latência por rota (`dashboard`, `agenda`) |
| `429` no Supabase | Limite de Auth por IP (ver riscos abaixo) |

O resumo bruto fica em `scripts/load/results/` (ignorado pelo Git).

Durante o teste acompanhe:

- **Vercel** → Observability/Logs: 5xx, `FUNCTION_INVOCATION_TIMEOUT`,
  invocations e duração.
- **Supabase** → Database: CPU, memória e conexões; Auth Logs: 429.
- **Site real**: abra `/dashboard` e faça um login manual ao final.

## Critério de aprovação

| Métrica | Alvo |
|---|---|
| 5xx / 429 | 0 |
| Erro total | < 1% |
| `p95` de `/dashboard` e `/agenda` | ≤ 2,5 s |
| `p99` | ≤ 5 s |
| Supabase | CPU < 80%, sem 429 de Auth |

Aborte se: erro > 5% por 30 s, `p95` > 5 s por 60 s, CPU do Supabase > 85% ou
qualquer 429.

## Riscos e limites conhecidos

1. **Auth por IP**: `/auth/v1/user` tem limite padrão de 30 req/5 min por IP.
   Só a coordenação dispara essa chamada (2× por visita: middleware + página),
   por isso ela é só 15% do mix.
2. **Login em massa**: o endpoint de token tem limite de 150 req/5 min por IP.
   Nunca faça login durante o teste; reutilize os cookies capturados.
3. **Free tier**: 200 usuários por 10 min geram dezenas de milhares de requests
   e queries. Rode fora do horário de uso e confira a quota.
4. **Vercel Firewall/challenge**: se o k6 receber 403, libere o IP do teste ou
   desative o challenge durante a janela.
5. **Sessão expirada**: cookie de coordenação vence em ~1 h; o teste inteiro dura
   menos que isso. Se aparecer 3xx, capture novamente.

## Troubleshooting

| Sintoma | Causa provável |
|---|---|
| `Missing environment variable COMPANY_COOKIE` | `.env.load.local` não carregado ou vazio |
| 302/307 em `/dashboard` | Cookie inválido/expirado ou `SESSION_SECRET` diferente do ambiente |
| `connection refused` / `EAI_AGAIN` | `BASE_URL` errado; no Docker use `host.docker.internal` |
| `403` uniforme | Firewall/challenge da Vercel |
| `login accepted` falhando | Senha/`COMPANY_ID` incorretos, ou cookie de companhia de outro ambiente |
