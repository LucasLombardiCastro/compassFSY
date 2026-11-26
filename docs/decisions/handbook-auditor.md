# Handbook Fidelity Auditor — Design & Decisions

- **Status:** implemented and passing
- **Scope:** Compass FSY 2027 (Campinas) handbook content
- **Primary source:** `Manual_Equipe.pdf`
- **Companion ADR:** [`docs/decisions/0007-handbook-fidelity.md`](../docs/decisions/0007-handbook-fidelity.md)
- **Runbook:** [`docs/handbook-fidelity.md`](../docs/handbook-fidelity.md)

---

## 1. Executive summary

The Handbook Fidelity Auditor guarantees that every handbook dialog shown in
Compass FSY matches the team manual exactly.

The solution has two layers:

1. **A deterministic audit engine and CI gate.**
   It converts the PDF into a local snapshot, generates the website content
   from a human-audited source map, commits an opaque hash manifest, and fails
   the build if any activity, role, block, list item, list depth, punctuation
   mark, or page reference differs.

2. **A read-only OpenCode subagent.**
   The `handbook-auditor` subagent runs the deterministic audit, explains exact
   differences, and proposes corrections. It never decides pass/fail and never
   edits files.

The current result:

```text
Entries: 43
Targets: 106
Agenda events: 93
Snapshot: yes
Failures: 0
```

---

## 2. Business context

Compass FSY coordinates activity planning for FSY 2027 in Campinas, Brazil.
The application supports roughly 100 volunteers and 650+ participants,
organised into companies led by consultant pairs. Leadership tracks each
company's progress in real time, while a read-only guest mode doubles as a
public portfolio demo.

The **Manual da Equipe** is the operational source of truth. It defines:

- what each activity is;
- what consultants, assistant coordinators, coordinators and the director
  couple must do;
- supervision and safety rules;
- meal, check-in, lights-out and emergency procedures;
- dress, conduct and testimony guidance.

If the website shows a different instruction from the manual, the team receives
two competing versions of the same operational rule. That is not a cosmetic
content issue. It can cause:

- inconsistent supervision between companies;
- missed safety or health instructions;
- wrong role assignments;
- confusion during time-sensitive activities;
- loss of trust in the application;
- compliance and safeguarding risk.

The old content was a hand-curated excerpt. It was readable, but it allowed
paraphrases, merged bullets, changed punctuation and omitted sentences. The
business requirement is therefore explicit: **the website must not differ from
the handbook.**

---

## 3. What the agent is — and what it is not

### It is

- A deterministic comparison of generated website content against a committed
  hash manifest derived from the PDF.
- A repeatable quality gate that runs in CI without the PDF.
- A read-only troubleshooting assistant that explains failures.
- An audit trail linking every generated block to an exact PDF range.

### It is not

- An LLM that reads the PDF and decides whether the text “looks right”.
- A replacement for human review of the source map.
- A tool that silently skips inconvenient text.
- A runtime dependency in the browser or in production traffic.

An LLM-only audit was rejected because it cannot guarantee a zero-difference
result. A model can miss a punctuation mark, a negative word, or a whole
sentence. The deterministic gate is the oracle; the subagent is the
explanation layer.

---

## 4. Architecture at a glance

```text
Manual_Equipe.pdf
        │  Ghostscript XML (pages, fonts, bboxes, bullets)
        ▼
.handbook/manual-snapshot.json        local only, gitignored
        │
        ├── source-map.ts             committed, human-audited ranges
        │
        ├── generated-content.ts      committed, generated website content
        │
        └── fidelity-manifest.json    committed, hashes only (no manual text)
                    │
                    ▼
        fidelity.test.ts / handbook:audit
                    │
                    ▼
        handbook-auditor subagent     read-only explanation
```

### 4.1 Local snapshot

`npm run handbook:snapshot` runs Ghostscript in XML mode:

```sh
gs -q -dNOPAUSE -dBATCH -sDEVICE=txtwrite -dTextFormat=1 \
  -sOutputFile=- Manual_Equipe.pdf
```

The parser extracts:

- page index and printed page number;
- text spans with font, size and bounding box;
- lines reconstructed from spans;
- headings and heading levels;
- paragraphs;
- list items with nested depth (`●` = level 0, `○` = level 1);
- quotes and attributions;
- notes;
- page footers and page numbers, which are removed;
- running headers, which are removed.

It also handles:

- headings split across multiple lines;
- paragraphs and list items continuing across pages;
- spacing lost in the PDF text layer, using span and character gaps where
  available;
- a coverage check that reports any non-footer line not carried into a block.

The snapshot is written to `.handbook/manual-snapshot.json` and is
**gitignored**. It contains the full manual text and is only used locally.

### 4.2 Source map

`src/features/agenda/handbook/fidelity/source-map.ts` is the human-audited
contract. For every one of the 43 handbook entries it defines:

- the PDF page and text anchor where the activity starts;
- the page and text anchor where it ends;
- the last included page when no end anchor is used;
- whether the activity heading is included;
- the role target or default target;
- explicit skips with a reason, when text is intentionally not displayed.

The source map is the only place where a human decides **which handbook text
belongs to which activity**. This is deliberate. The PDF does not have a clean
one-to-one mapping between printed sections and the agenda's activity model.
Some activities combine multiple printed sections; some printed sections cover
multiple roles; some pages contain more than one activity.

The source map makes those editorial boundaries explicit and reviewable.

### 4.3 Generated content

`src/features/agenda/handbook/generated-content.ts` is generated from the local
snapshot and the source map. It is committed and used by the application.

Rules:

- Do not edit it by hand.
- To change what the website shows, change the source map or the extractor,
  then regenerate.
- The content is organised by `overview` and by role:
  `CONSULTANTS`, `ASSISTANT_COORDINATOR`, `COORDINATOR`, `DIRECTOR`.
- Nested list depth is preserved and rendered by the dialog.

This replaced the previous hand-curated `ENTRIES` array in `content.ts`.
`content.ts` now re-exports the generated content and the event rules.

### 4.4 Hash manifest

`src/features/agenda/handbook/fidelity-manifest.json` is committed and contains
**only hashes and locators**, never handbook text.

It records:

- the PDF SHA-256;
- the local snapshot SHA-256;
- the source-map SHA-256;
- for every entry: page references and per-target block hashes;
- block kind, list item hashes and list depths;
- quote attribution hashes;
- the expected entry for every agenda event;
- the three approved no-instruction activities.

This is the artifact that makes the gate portable. CI does not need the PDF,
Ghostscript, or a parser dependency. It needs only the manifest and the
generated content.

### 4.5 Deterministic gate

`src/features/agenda/handbook/fidelity.test.ts` runs in `npm test` and checks:

- every generated entry exists in the manifest and vice versa;
- every role target exists;
- block count and block kind;
- block text hashes;
- list item count, order and depth;
- quote attribution;
- page references;
- every agenda event resolves to the expected entry;
- the three approved no-instruction activities are exactly the approved set;
- the source map has not changed without regenerating the manifest;
- the local PDF hash and snapshot hash match, when those files are available;
- the parser did not drop any PDF line, when the local snapshot is available.

The test also contains mutation tests that prove the gate catches:

- an added word;
- a removed word;
- changed punctuation;
- a removed block;
- changed list depth;
- reordered blocks;
- changed page references.

Those tests are important. They prove the gate is not a no-op and that a
future refactor cannot weaken the comparison silently.

### 4.6 Audit CLI

`npm run handbook:audit` runs the same comparison and produces a human-readable
report. It supports:

```bash
npm run handbook:audit
npm run handbook:audit -- --json
npm run handbook:audit -- --entry count-silence
```

When the local snapshot is available, it also shows the expected handbook text
next to the website text. In CI or on a machine without the PDF, it still
reports the deterministic hash failures.

### 4.7 OpenCode subagent

`.opencode/agents/handbook-auditor.md` defines a read-only subagent.

It can:

- read the repository;
- run `npm run handbook:audit`;
- run `npm run handbook:snapshot`;
- run the handbook Vitest file;
- inspect `git status` and `git diff`.

It cannot:

- edit or write files;
- run `handbook:content` or `handbook:manifest`;
- report success unless the audit exits 0.

Its system prompt requires it to quote the audit result, cite exact pages, and
propose exact replacements rather than paraphrases.

The permission rules were initially too narrow (`**/*` did not match root files,
and the broad deny blocked `external_directory`). They were corrected to
`read`/`glob`/`grep` with `*`, an explicit `external_directory` allow, and shell
patterns with a space before `*` so commands with arguments match. The subagent
was then run successfully and reported zero failures.

---

## 5. Key decisions

| # | Decision | Why |
|---|---|---|
| 1 | **Deterministic hashes, not LLM judgment** | An LLM cannot guarantee a zero-difference result. Hashes can. |
| 2 | **Opaque manifest, not committed full text** | The PDF is internal and the repo will be public. The manifest proves equality without storing another full copy of the manual. |
| 3 | **Local PDF and local snapshot** | The PDF is already gitignored. CI must not depend on a private binary or Ghostscript. |
| 4 | **Generated content, not hand-edited excerpts** | Hand editing caused the original drift. Generation makes the PDF the source of truth. |
| 5 | **Human-audited source map** | The PDF's layout does not map one-to-one to the agenda model. The mapping must be explicit and reviewable. |
| 6 | **Full sections, not excerpts** | The requirement is completeness, not a summary. Intentional omissions must be explicit skips with a reason. |
| 7 | **Preserve the printed text, including typos** | The website must match what the manual says. If the manual prints a typo, the website shows the typo. |
| 8 | **Compare text, punctuation, order, structure and pages** | These are the things that change operational meaning. |
| 9 | **Do not compare font-level bold/italic in v1** | The PDF text layer does not expose inline emphasis consistently. The snapshot preserves font metadata so this can be added later. |
| 10 | **List depth is part of the contract** | Nested bullets carry meaning. Flattening them changes the instructions. |
| 11 | **Explicit role targets** | The same section can be addressed to consultants, assistant coordinators, coordinators and the director couple. Wrong role assignment is a content bug. |
| 12 | **No new PDF parser dependency** | Ghostscript is needed only for local regeneration. CI uses the committed manifest. |
| 13 | **Read-only subagent** | The agent explains and proposes; humans approve changes to the source of truth. |
| 14 | **Fail closed** | Missing anchors, missing source maps, stale manifests, unapproved skips and new no-instruction activities fail the gate. |
| 15 | **Test-only fidelity code** | The parser, source map and manifest are not part of the client bundle. They run in Node/Vitest and scripts only. |

---

## 6. Why this is important

### 6.1 Operational correctness

The handbook is not marketing copy. It contains instructions about supervision,
health, safety, testimony meetings, lights-out, check-in, meals and emergency
procedures. A missing sentence can change what a volunteer does with 650+
participants.

### 6.2 Trust

Leaders and consultants must be able to open an activity and trust that the
text is the manual's text. A single visible difference undermines that trust.

### 6.3 Auditability

Every generated block is traceable to a PDF range and a source-map decision.
When a question arises, the team can answer:

- which page does this come from?
- which activity does it belong to?
- was anything intentionally skipped?
- when did it change?

### 6.4 Regression prevention

Content drift usually happens in small edits: a comma, a bullet, a sentence
removed for “readability”. The gate makes those edits fail immediately.

### 6.5 Privacy and repository hygiene

The PDF is internal and the repository will be public. Committing the full
manual text or another full copy of it is undesirable. The opaque manifest lets
the public repo verify fidelity without publishing a second full copy.

### 6.6 Lower review cost

Reviewers no longer need to compare long prose manually. They review the
source-map diff and the generated content diff, and the gate proves the rest.

---

## 7. Business decisions

### 7.1 The handbook is canonical

The website does not rewrite, summarise or “improve” the manual. If the manual
changes, the website changes. If the website wants different wording, that is a
product/content decision that must first change the manual or be recorded as an
explicit skip with a reason.

### 7.2 The manual stays internal

`Manual_Equipe.pdf` remains gitignored. The committed artifacts are:

- the source map (ranges and anchors);
- the generated content;
- the hash manifest.

The local snapshot is for maintainers only.

### 7.3 Human review is mandatory for source-of-truth changes

Changes to the PDF, the extractor or the source map require a maintainer to:

1. regenerate the snapshot;
2. regenerate the content;
3. regenerate the manifest;
4. review the diff;
5. run the audit and the full quality gate.

The agent cannot perform steps 2–3 by design.

### 7.4 No AI in the pass/fail path

The CI gate is deterministic. This keeps the build fast, reproducible and
inexpensive. The subagent is an optional productivity tool, not a dependency.

### 7.5 Accepted trade-offs

- Font-level bold/italic is not compared in v1.
- The source map is manual and must be maintained when activities are added or
  reorganised.
- The local PDF is required to explain failures and regenerate artifacts.
- The manifest is opaque in CI; a failing hash does not show the expected text
  unless the local snapshot is available.

These trade-offs were accepted because they preserve the 100% text guarantee
without committing the manual or adding a runtime parser dependency.

---

## 8. Operational runbook

### 8.1 Prerequisites

- `Manual_Equipe.pdf` at the repository root (not committed).
- Ghostscript (`gs`) for regeneration only.
- Node 24+.

### 8.2 Commands

```bash
npm run handbook:snapshot   # PDF -> local snapshot
npm run handbook:content    # snapshot + source map -> generated content
npm run handbook:manifest   # snapshot + source map -> hash manifest
npm run handbook:audit      # compare and explain
npm test                    # CI gate, including fidelity.test.ts
```

### 8.3 Adding or changing an activity

1. Add or adjust the source-map slice in
   `src/features/agenda/handbook/fidelity/source-map.ts`.
2. Run `npm run handbook:snapshot`.
3. Run `npm run handbook:content`.
4. Run `npm run handbook:manifest`.
5. Run `npm run handbook:audit -- --entry <id>`.
6. Review the generated-content diff and the manifest diff.
7. Run the six-command quality gate.

### 8.4 New PDF version

1. Replace `Manual_Equipe.pdf`.
2. Run `npm run handbook:snapshot`; the audit will report the new PDF hash.
3. Regenerate content and manifest.
4. Review every changed entry. Pay special attention to changed page numbers,
   renamed headings and moved sections.
5. Run the audit until it reports zero failures.
6. Commit the PDF-free artifacts with a clear message.

### 8.5 Fixing a failure

- If the audit says the source map is wrong, fix the source map and regenerate.
- If the website text is wrong, do not edit `generated-content.ts` by hand.
  Fix the source-map range or the parser, then regenerate.
- If the audit says a skip is missing, add an explicit skip with a reason and
  review it.
- If the audit says the manifest is stale, regenerate it and review the diff.

### 8.6 Running the subagent

```text
Use the handbook-auditor subagent to audit the handbook.
```

The subagent runs the audit and reports failures with page references and
proposed exact replacements. It does not edit files.

---

## 9. Current status and metrics

| Item | Value |
|---|---|
| Handbook entries | 43 |
| Role/overview targets | 106 |
| Agenda events checked | 93 |
| Approved no-instruction activities | 3 |
| Audit failures | 0 |
| Test suite | 117 tests passing |
| CI gate | `typecheck`, `lint`, `format:check`, `test`, `knip`, `build` |
| PDF | local only, gitignored |
| Manifest | committed, hashes only |

Known limitations:

- Font-level bold/italic is preserved in the local snapshot but not compared
  in v1.
- Image-only content would need OCR; the current manual is text-based.
- The source map is manual and must be reviewed when the handbook changes.
- The subagent cannot regenerate committed artifacts; that is intentional.

Future improvements:

- Add font-aware emphasis comparison.
- Add a source-map coverage dashboard.
- Add an automatic diff summary for manifest changes.
- Add OCR fallback for any future image-only pages.
- Add a CI job for scheduled manifest verification against a private PDF
  artifact, if the organization wants the PDF available outside maintainer
  machines.

---

## 10. Related documents

- [`docs/handbook-fidelity.md`](../docs/handbook-fidelity.md) — runbook.
- [`docs/decisions/0007-handbook-fidelity.md`](../docs/decisions/0007-handbook-fidelity.md) — formal ADR.
- [`AGENTS.md`](../AGENTS.md) — repository instructions and quality gate.
- [`ARCHITECTURE.md`](../ARCHITECTURE.md) — system map.
- [`PLAN.md`](../PLAN.md) — roadmap.
