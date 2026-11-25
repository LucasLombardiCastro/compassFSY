# RAG foundation (design only)

This documents the design for a retrieval-augmented assistant over the Compass FSY
dashboard and the attached handbook. **Nothing here is implemented yet.** The metric
catalog ([`metrics-catalog.json`](metrics-catalog.json)) is the machine-readable
source of truth; the evaluation set is in
[`evaluation-set.md`](evaluation-set.md).

## 1. Knowledge sources inventory

| Source | Type | Content | Freshness |
|---|---|---|---|
| [`docs/metrics.md`](../metrics.md) + `metrics-catalog.json` | structured | dashboard metrics, formulas, permissions | manual, kept in sync |
| `src/features/agenda/schedule.ts` | structured | official FSY agenda (dates, times, roles, planning flags) | manual |
| `src/features/agenda/dress-code.ts` | structured | per-day dress code | manual |
| `docs/database.md`, `ARCHITECTURE.md`, ADRs | prose | data model, session model, permissions, decisions | manual |
| Handbook (attached PDF/Markdown) | prose | dress code, glossary, company/consultant/leadership concepts | manual |

Concepts to expose: company (*companhia*), consultant pair, leadership roles
(Casal Diretor, Coordenador, CA), joint vs separated vs "no planning" activities,
the daily agenda, dress code.

## 2. Chunking strategy

- **Handbook / prose** — chunk by heading (`#`, `##`, `###`), ~300–600 tokens per
  chunk with ~10% overlap. Each chunk keeps metadata: `source`, `section` (heading
  path), `page`, `version`, `language=pt-BR`.
- **Docs** — one chunk per section (architecture, database, ADR); overlap is
  unnecessary because they are already small and self-contained.
- **Metrics/screens/charts** — not embedded; they are retrieved *structurally* from
  `metrics-catalog.json` (see §4).

**Embedding model** — a multilingual model that is strong on Portuguese, e.g.
`text-embedding-3-large` (OpenAI) or `multilingual-e5-large` (open, self-hostable).
Choose the OpenAI model if the LLM provider is already OpenAI; prefer
`multilingual-e5-large` if self-hosting to avoid sending handbook content to a
third-party embedding API.

## 3. Two question types, two paths

1. **Handbook / conceptual questions** ("qual a roupa do dia 3?") → retrieval over
   embedded chunks. Consider hybrid search (BM25 + dense) and a reranker for
   accuracy.
2. **Live dashboard questions** ("quantos planos a companhia X terminou?") → **no
   free-form text-to-SQL.** Instead expose a small set of vetted, typed, read-only
   query functions (tools) that reuse the existing domain logic
   (`completedCompanyEventIds`, `buildCompanyPlanGroups`) so numbers are never
   invented. Initial tool surface:
   - `getCompanyCompletion(companyId)`
   - `getGlobalCompletion()`
   - `getPerDayCompletion(companyId)`
   - `getAgenda(day?)`
   - `listCompanies()`

## 4. Permission model (main risk)

The app uses the service-role key, so a RAG would bypass authorization by default.
Every retrieval and tool call must run through the same guards as the UI
(`isGuestUser`/`requireAdmin`/`requireCompany`/`getSessionUser`) and be scoped by
session role:

| Role | Sees |
|---|---|
| Leadership (DIRECTOR/COORDINATOR) | all companies + all metrics |
| ASSISTANT_COORDINATOR | own companies only |
| Company | own company only |
| Guest | mock data only; can never write |

Permission metadata is attached to chunks and metrics and **filtering happens
before the model sees content** (retrieval-time filter + tool-scope guard). A
company asking about another company gets either a scoped answer or "I don't know".

## 5. Architecture proposal

```mermaid
flowchart LR
    Q[Question] --> G[Session guard<br/>getSessionUser]
    G --> R{Router: concept vs live}
    R -->|concept| E[Retriever<br/>hybrid + rerank]
    E --> P[Prompt template<br/>+ permission-filtered chunks]
    R -->|live| T[Read-only tools<br/>reuse domain logic]
    T --> P
    P --> LLM[LLM provider]
    LLM --> A[Answer in pt-BR, cited]
```

- **Vector store** — Supabase `pgvector` keeps everything in one place, but check the
  free-tier limits (storage + dimensions) against the handbook size; an alternative
  is a dedicated vector index (e.g. Pinecone) if the handbook is large.
- **Retriever** — hybrid (BM25 + dense) with a reranker; top-k ~5 chunks.
- **Prompt template** — trusted instructions + permission-filtered context + the
  question. Retrieved text is treated as untrusted data (see §7).
- **LLM provider options** — OpenAI (gpt-4o-mini) or a hosted open model; compare
  cost and rate limits. **Streaming** responses; **per-user rate limiting** on the
  assistant endpoint.
- **UI placement** — a chat panel in the app shell, gated by the same session.

## 6. Answer rules

- Cite the source (handbook section or metric name) with every answer.
- Say "I don't know" when retrieval confidence is low.
- Never invent numbers: live metrics come only from the typed tools.
- Reply in pt-BR.

## 7. Safety

- Treat retrieved text as **untrusted data** (prompt injection): separate trusted
  instructions from content, and never let retrieved text override instructions.
- Read-only tool surface; no tool can write.
- Do not log sensitive data (PII, secrets); reuse `src/lib/logger.ts`.

## 8. Evaluation

See [`evaluation-set.md`](evaluation-set.md) — 28 question/expected-answer pairs in
pt-BR covering handbook, metrics, permission-boundary and out-of-scope cases, plus
how to measure retrieval relevance and answer faithfulness.
