# 7. Handbook fidelity gate

- **Status:** accepted
- **Context:** The activity handbook dialogs are derived from
  `Manual_Equipe.pdf`. The previous content was manually curated and could
  paraphrase, omit or alter instructions. The PDF is intentionally gitignored
  because the repository will be public, so CI cannot read it.
- **Decision:** Keep a committed, human-audited source map that defines the
  exact PDF range for every activity. Generate the website content from a local
  PDF snapshot, and commit an opaque manifest of expected block hashes. A
  Vitest gate compares every generated entry, role, block, list depth and page
  reference with the manifest. The full PDF text and the local snapshot stay
  out of git. An OpenCode subagent runs the same audit and explains failures,
  but is read-only and never decides pass/fail.
- **Consequences:** The gate is deterministic and runs in CI without the PDF or
  Ghostscript. The manifest must be regenerated when the PDF or source map
  changes, and reviewers must inspect the resulting diff. The source map is the
  manual contract; every skipped sentence needs an explicit reason. Font-level
  bold/italic is not compared in the first version. The website shows complete
  sections instead of excerpts.
- **Alternatives considered:** An LLM-only audit was rejected because it cannot
  guarantee a zero-difference result. Parsing the PDF directly in CI was
  rejected because the PDF is not committed and would add a parser dependency
  to every environment. Storing the full extracted text in git was rejected in
  favour of an opaque hash manifest.
