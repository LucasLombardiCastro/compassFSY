import { createHash } from "node:crypto";

import { AGENDA_SCHEDULE } from "../../schedule.ts";
import type { HandbookEntry } from "../types.ts";
import { hashEntry } from "./canonical.ts";
import { buildAllEntries } from "./extract.ts";
import { findHandbookRule } from "./rules.ts";
import { HANDBOOK_SOURCE_MAP, NO_INSTRUCTIONS } from "./source-map.ts";
import type { FidelityManifest, ManualSnapshot } from "./types.ts";

function sha256(value: string): string {
  return createHash("sha256").update(value).digest("hex");
}

export function agendaKey(event: {
  date: string;
  start: string;
  title: string;
}): string {
  return `${event.date}T${event.start}|${event.title}`;
}

export function buildManifest(
  snapshot: ManualSnapshot,
  entries: HandbookEntry[]
): FidelityManifest {
  const expectedEntries = buildAllEntries(
    snapshot,
    HANDBOOK_SOURCE_MAP,
    entries
  );

  const manifestEntries: FidelityManifest["entries"] = {};

  for (const entry of expectedEntries) {
    manifestEntries[entry.id] = {
      pages: entry.pages,
      targets: hashEntry(entry),
    };
  }

  const agenda: FidelityManifest["agenda"] = {};
  const missingRules: string[] = [];

  for (const event of AGENDA_SCHEDULE) {
    const rule = findHandbookRule(event.title, event.date);
    if (!rule) {
      missingRules.push(`${event.date} — ${event.title}`);
      continue;
    }
    agenda[agendaKey(event)] = rule.contentId;
  }

  if (missingRules.length > 0) {
    throw new Error(
      `[handbook] agenda events without a handbook rule:\n${missingRules.join("\n")}`
    );
  }

  return {
    version: 1,
    pdfSha256: snapshot.pdfSha256,
    snapshotSha256: sha256(JSON.stringify(snapshot)),
    sourceMapSha256: sha256(JSON.stringify(HANDBOOK_SOURCE_MAP)),
    generatedAt: new Date().toISOString(),
    entries: manifestEntries,
    agenda,
    noInstructions: NO_INSTRUCTIONS,
  };
}
