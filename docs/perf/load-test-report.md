# Relatório de teste de carga — 200 sessões simultâneas

> **Status:** Fase A concluída (visitante / build local). Fases B (preview) e C
> (produção) pendentes de cookies de companhia/coordenação e de janela acordada.

## Metadados

| Campo | Valor |
|---|---|
| Data | 2026-11-25 |
| Commit (SHA) | `d2a3456` + alterações locais não commitadas |
| Ambiente | Local — build de produção (`next build` + `next start`) |
| URL alvo | `http://127.0.0.1:3100` |
| Máquina | macOS (darwin/arm64), Node 24.18.0 |
| Executor | k6 2.4.0 (Homebrew) |
| Janela | ~22:48 – 23:01 (America/Sao_Paulo) |
| Sessão usada | Visitante (JWT `GUEST` gerado localmente) |

## Cenários executados

| Cenário | Configuração | Resultado |
|---|---|---|
| S0 smoke | 1 VU, 1 iteração | Aprovado |
| S1 steady | 0→200 VUs, 5 min em 200, 10 min total | Aprovado |
| S2 spike | 0→300 VUs em 30 s, 2 min | Aprovado |
| S3 login | 10/min | **Não executado** (sem `COMPANY_PASSWORD`) |

## Resultados

| Métrica | S0 smoke | S1 steady | S2 spike | Alvo |
|---|---|---|---|---|
| Requests totais | 3 | 7.898 | 2.496 | — |
| RPS médio | 4,98 | 12,99 | 18,80 | — |
| `http_req_failed` | 0,00% | 0,00% | 0,00% | < 1% |
| `checks` | 100% | 100% | 100% | > 99% |
| p50 `/dashboard` | 37 ms | 20 ms | 16 ms | — |
| p95 `/dashboard` | 508 ms¹ | 46 ms | 43 ms | ≤ 2,5 s |
| p99 `/dashboard` | — | 63 ms | 58 ms | ≤ 5 s |
| p95 `/agenda` | — | 50 ms | 47 ms | ≤ 2,5 s |
| p99 `/agenda` | — | 71 ms | 60 ms | ≤ 5 s |
| 5xx | 0 | 0 | 0 | 0 |
| 429 | 0 | 0 | 0 | 0 |

¹ Inclui o primeiro request após o boot do servidor (cold start local).

## Observações de infraestrutura

### Escopo real desta execução

- Todas as sessões foram **visitante**: as páginas usam dados mock em memória e
  **não consultam o Supabase**. O teste mediu o tier de aplicação (middleware,
  JWT local, render SSR e entrega das páginas), não o banco nem o Auth.
- k6 e servidor rodaram na **mesma máquina**, disputando CPU. Os números são um
  limite inferior do que a Vercel entregaria com a mesma carga.
- Nenhuma requisição foi enviada à produção.

### Vercel

- Não aplicável nesta fase (execução local).

### Supabase

- Nenhuma query por página (modo visitante). O smoke consultou a lista de
  companhias uma vez em `/login`.
- Sem 429, sem erros de conexão.

## Gargalos encontrados

1. Nenhum no tier de aplicação até 300 VUs em modo visitante.
2. O caminho autenticado (5 queries por dashboard/agenda + Auth de coordenação)
   ainda **não foi medido** — é onde os limites do Supabase aparecem.

## Decisão

- [x] Fase A aprovada — app mantém 200–300 sessões visitante sem erro
- [ ] Fase autenticada — pendente
- [ ] Fase produção — pendente

## Próximos passos

1. Preencher `scripts/load/.env.load.local` com `COMPANY_COOKIE` e
   `LEADERSHIP_COOKIES` (e `COMPANY_PASSWORD` para o login).
2. Rodar `steady.js` com o mix 60/25/15 contra o build local (Fase A
   autenticada) e acompanhar CPU/conexões do Supabase.
3. Repetir no preview da Vercel (Fase B) e, em janela de baixo uso, na produção
   (Fase C).
4. Comparar com esta linha de base para isolar o custo do banco.

## Anexos

- Resumos brutos: `scripts/load/results/*.json` (não versionados)
- Logs: `/tmp/load-smoke.log`, `/tmp/load-steady.log`, `/tmp/load-spike.log`
  (temporários)
