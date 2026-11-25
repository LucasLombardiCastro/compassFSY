import { readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";

import { buildManifest } from "../../src/features/agenda/handbook/fidelity/build-manifest.ts";
import type { ManualSnapshot } from "../../src/features/agenda/handbook/fidelity/types.ts";
import { GENERATED_HANDBOOK_CONTENT } from "../../src/features/agenda/handbook/generated-content.ts";
import type { HandbookEntry } from "../../src/features/agenda/handbook/types.ts";

const snapshotPath = resolve(
  process.cwd(),
  process.argv[2] ?? ".handbook/manual-snapshot.json"
);
const outputPath = resolve(
  process.cwd(),
  process.argv[3] ?? "src/features/agenda/handbook/fidelity-manifest.json"
);

const snapshot = JSON.parse(
  readFileSync(snapshotPath, "utf8")
) as ManualSnapshot;
const manifest = buildManifest(
  snapshot,
  GENERATED_HANDBOOK_CONTENT as unknown as HandbookEntry[]
);

writeFileSync(outputPath, `${JSON.stringify(manifest, null, 2)}\n`, "utf8");

const targets = Object.values(manifest.entries).reduce(
  (total, entry) => total + Object.keys(entry.targets).length,
  0
);

process.stdout.write(
  [
    `Wrote ${outputPath}`,
    `Entries: ${Object.keys(manifest.entries).length}`,
    `Targets: ${targets}`,
    `Agenda events: ${Object.keys(manifest.agenda).length}`,
    `PDF SHA-256: ${manifest.pdfSha256}`,
    `Source map SHA-256: ${manifest.sourceMapSha256}`,
  ].join("\n") + "\n"
);
