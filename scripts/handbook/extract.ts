import { mkdirSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";

import { buildSnapshotFromPdf } from "../../src/features/agenda/handbook/fidelity/pdf.ts";

const pdfPath = resolve(process.cwd(), process.argv[2] ?? "Manual_Equipe.pdf");
const outputPath = resolve(process.cwd(), ".handbook/manual-snapshot.json");

const snapshot = buildSnapshotFromPdf(pdfPath);

mkdirSync(resolve(process.cwd(), ".handbook"), { recursive: true });
writeFileSync(outputPath, `${JSON.stringify(snapshot, null, 2)}\n`, "utf8");

const textPages = snapshot.pages.filter((page) =>
  page.blocks.some((block) => block.text.length > 0)
);

process.stdout.write(
  [
    `Wrote ${outputPath}`,
    `Pages: ${snapshot.pageCount}`,
    `Pages with text: ${textPages.length}`,
    `PDF SHA-256: ${snapshot.pdfSha256}`,
    `XML SHA-256: ${snapshot.xmlSha256}`,
  ].join("\n") + "\n"
);
