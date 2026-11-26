import { createHash } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";

import {
  canonicalBlockText,
  canonicalizeEntry,
} from "../../src/features/agenda/handbook/fidelity/canonical.ts";
import { compareContentToManifest } from "../../src/features/agenda/handbook/fidelity/compare.ts";
import { buildAllEntries } from "../../src/features/agenda/handbook/fidelity/extract.ts";
import { findUncoveredLines } from "../../src/features/agenda/handbook/fidelity/pdf.ts";
import { HANDBOOK_SOURCE_MAP } from "../../src/features/agenda/handbook/fidelity/source-map.ts";
import type {
  CanonicalBlock,
  CanonicalTarget,
  FidelityFailure,
  FidelityManifest,
  ManualSnapshot,
} from "../../src/features/agenda/handbook/fidelity/types.ts";
import { GENERATED_HANDBOOK_CONTENT } from "../../src/features/agenda/handbook/generated-content.ts";
import type { HandbookEntry } from "../../src/features/agenda/handbook/types.ts";

const args = process.argv.slice(2);
const json = args.includes("--json");
const entryFilter = args.includes("--entry")
  ? args[args.indexOf("--entry") + 1]
  : undefined;

const manifestPath = resolve(
  process.cwd(),
  "src/features/agenda/handbook/fidelity-manifest.json"
);
const snapshotPath = resolve(process.cwd(), ".handbook/manual-snapshot.json");
const pdfPath = resolve(process.cwd(), "Manual_Equipe.pdf");

const manifest = JSON.parse(
  readFileSync(manifestPath, "utf8")
) as FidelityManifest;
const entries = GENERATED_HANDBOOK_CONTENT as unknown as HandbookEntry[];
const filteredEntries = entryFilter
  ? entries.filter((entry) => entry.id === entryFilter)
  : entries;

const report = compareContentToManifest(manifest, filteredEntries);
const failures = entryFilter
  ? report.failures.filter(
      (failure) =>
        failure.entryId === entryFilter || failure.target === "manifest"
    )
  : report.failures;

if (existsSync(pdfPath)) {
  const actualPdfHash = createHash("sha256")
    .update(readFileSync(pdfPath))
    .digest("hex");
  if (actualPdfHash !== manifest.pdfSha256) {
    failures.unshift({
      entryId: "*",
      target: "manifest",
      message:
        "Manual_Equipe.pdf changed; regenerate the snapshot, content, and manifest",
    });
  }
}

const snapshot: ManualSnapshot | undefined = existsSync(snapshotPath)
  ? (JSON.parse(readFileSync(snapshotPath, "utf8")) as ManualSnapshot)
  : undefined;

if (snapshot) {
  const snapshotHash = createHash("sha256")
    .update(JSON.stringify(snapshot))
    .digest("hex");
  if (snapshotHash !== manifest.snapshotSha256) {
    failures.unshift({
      entryId: "*",
      target: "manifest",
      message:
        "local snapshot is stale; regenerate content and manifest after changing the PDF or extractor",
    });
  }

  const uncovered = findUncoveredLines(snapshot);
  for (const line of uncovered.slice(0, 20)) {
    failures.unshift({
      entryId: "*",
      target: "manifest",
      message: `PDF line was not carried into a block (page ${line.page}): ${line.text}`,
    });
  }
  if (uncovered.length > 20) {
    failures.unshift({
      entryId: "*",
      target: "manifest",
      message: `${uncovered.length - 20} more uncovered PDF lines`,
    });
  }
}

const expectedEntries = snapshot
  ? new Map(
      buildAllEntries(snapshot, HANDBOOK_SOURCE_MAP, entries).map((entry) => [
        entry.id,
        entry,
      ])
    )
  : undefined;

function targetBlocks(
  entry: HandbookEntry | undefined,
  target: CanonicalTarget
): CanonicalBlock[] {
  if (!entry) return [];
  const canonical = canonicalizeEntry(entry);
  return canonical[target] ?? [];
}

function describeBlock(block: CanonicalBlock | undefined): string {
  if (!block) return "(missing)";
  return canonicalBlockText(block);
}

function enrich(failure: FidelityFailure) {
  if (!expectedEntries) return failure;
  if (failure.target === "manifest" || failure.target === "agenda") {
    return failure;
  }

  const expectedEntry = expectedEntries.get(failure.entryId);
  const actualEntry = entries.find((entry) => entry.id === failure.entryId);
  const target = failure.target as CanonicalTarget;
  const expectedBlocks = targetBlocks(expectedEntry, target);
  const actualBlocks = targetBlocks(actualEntry, target);
  const index = failure.blockIndex;

  return {
    ...failure,
    expected:
      index === undefined ? undefined : describeBlock(expectedBlocks[index]),
    actual:
      index === undefined ? undefined : describeBlock(actualBlocks[index]),
  };
}

const enriched = failures.map(enrich);

if (json) {
  process.stdout.write(
    JSON.stringify(
      {
        summary: {
          entries: report.checkedEntries,
          targets: report.checkedTargets,
          agendaEvents: report.checkedAgendaEvents,
          failures: enriched.length,
          snapshotAvailable: Boolean(snapshot),
        },
        failures: enriched,
      },
      null,
      2
    ) + "\n"
  );
} else {
  process.stdout.write(
    [
      "Handbook fidelity audit",
      `Entries: ${report.checkedEntries}`,
      `Targets: ${report.checkedTargets}`,
      `Agenda events: ${report.checkedAgendaEvents}`,
      `Snapshot: ${snapshot ? "yes" : "no (expected text unavailable)"}`,
      `Failures: ${enriched.length}`,
      "",
    ].join("\n")
  );

  for (const failure of enriched) {
    process.stdout.write(
      [
        `FAIL ${failure.entryId} / ${failure.target}${failure.blockIndex !== undefined ? ` / block ${failure.blockIndex}` : ""}`,
        `  ${failure.message}`,
        ...(failure.expected !== undefined
          ? [`  expected: ${failure.expected}`]
          : []),
        ...(failure.actual !== undefined
          ? [`  actual:   ${failure.actual}`]
          : []),
        "",
      ].join("\n")
    );
  }

  if (enriched.length === 0) {
    process.stdout.write("All handbook entries match the source map.\n");
  }
}

process.exitCode = enriched.length === 0 ? 0 : 1;
