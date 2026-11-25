# Handbook fidelity

Every activity dialog must show the handbook's instructions exactly as they
appear in `Manual_Equipe.pdf`. This document explains the deterministic check,
how to regenerate it, and how to fix a failure.

## Why this exists

The handbook content used to be hand-curated excerpts. That allowed
paraphrases, missing sentences and changed punctuation. The fidelity gate now
treats the PDF as the source of truth:

- `src/features/agenda/handbook/fidelity/source-map.ts` defines the exact PDF
  range for every activity.
- `src/features/agenda/handbook/generated-content.ts` is generated from those
  ranges. Do not edit it by hand.
- `src/features/agenda/handbook/fidelity-manifest.json` is a committed,
  opaque manifest of hashes generated from the same ranges. It contains no
  handbook text.
- `src/features/agenda/handbook/fidelity.test.ts` fails if any rendered block
  differs from the manifest.

The PDF is intentionally gitignored (`*.pdf`), so CI cannot read it. The
manifest is the portable evidence; the PDF and local snapshot are used to
explain failures.

## Prerequisites

Place `Manual_Equipe.pdf` at the repository root. It is not committed.

Ghostscript (`gs`) is required only when regenerating the local snapshot. CI
does not need it.

## Commands

```bash
npm run handbook:snapshot   # PDF -> .handbook/manual-snapshot.json (local only)
npm run handbook:content    # snapshot + source map -> generated-content.ts
npm run handbook:manifest   # snapshot + source map -> fidelity-manifest.json
npm run handbook:audit      # compare generated content with the manifest
npm test                    # includes the fidelity gate
```

`handbook:audit` supports `--entry <id>` and `--json`.

## Trust chain

```
Manual_Equipe.pdf
  -> .handbook/manual-snapshot.json   (local, gitignored)
  -> source-map.ts                    (committed ranges)
  -> generated-content.ts             (committed text)
  -> fidelity-manifest.json           (committed hashes)
  -> fidelity.test.ts                 (CI gate)
```

The manifest records the PDF SHA-256, the snapshot SHA-256 and the source-map
SHA-256. If the PDF changes, `handbook:audit` reports it and the maintainer must
regenerate the snapshot, content and manifest and review the diff. If the source
map changes without regenerating the manifest, the test fails.

## Source map

Each entry lists one or more slices:

```ts
"count-silence": {
  entryId: "count-silence",
  slices: [
    {
      start: { page: 67, text: "Contagem noturna dos participantes" },
      end: { page: 67, text: "Hora do silêncio" },
      includeStartHeading: true,
    },
  ],
},
```

- `start` and `end` are normalized prefixes of the first included and first
  excluded PDF block. The end is exclusive.
- `endPage` is the last included page when `end` is omitted.
- `target` forces every block into one target (used for multi-page meal
  references).
- `defaultTarget` is used for text before the first role heading.
- `includeStartHeading` keeps or drops the slice's first activity heading.
- Role headings (`Consultores`, `Coordenadores Assistentes`, `Coordenadores`,
  `Casal Diretor da Sessão`) split the content into tabs automatically.

No silent omissions: every sentence in a slice must be rendered. If text must
be intentionally skipped, add an explicit `skips` slice with a reason and
review it.

## What is compared

Compared exactly:

- letters, digits, accents, case
- punctuation, quotes and dashes
- block order
- block kind (paragraph, list, subheading, quote, note)
- list item order and nesting depth
- page references

Normalized only for extraction artifacts:

- line wrapping and justification whitespace
- page footers and page numbers
- the website's `**` / `_` presentation markers
- hyphenated line breaks (`cuidadosa- mente` -> `cuidadosamente`)

Not compared:

- font-level bold/italic emphasis
- line breaks and page layout
- the activity title shown in the dialog header (the source map records the
  exact PDF headings separately)

## Fixing a failure

1. Run `npm run handbook:audit -- --entry <id>`.
2. If the audit says the source map is wrong, fix `source-map.ts` and rerun
   `handbook:snapshot`, `handbook:content` and `handbook:manifest`.
3. If the website text is wrong, do **not** edit `generated-content.ts` by
   hand. Fix the source-map range or the parser, then regenerate.
4. Run `npm run handbook:audit` until it reports zero failures.
5. Run the six-command quality gate.

## The handbook-auditor subagent

Use the project subagent for an interactive audit:

```text
Use the handbook-auditor subagent to audit the handbook.
```

The subagent is read-only. It runs the audit, explains exact differences and
proposes replacements. It cannot edit files or regenerate committed artifacts.
