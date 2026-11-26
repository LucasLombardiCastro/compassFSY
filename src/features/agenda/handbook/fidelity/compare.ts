import { createHash } from "node:crypto";

import { AGENDA_SCHEDULE } from "../../schedule.ts";
import type { HandbookEntry } from "../types.ts";
import { agendaKey } from "./build-manifest.ts";
import {
  canonicalizeEntry,
  canonicalTargets,
  hashTarget,
} from "./canonical.ts";
import { findHandbookRule } from "./rules.ts";
import { HANDBOOK_SOURCE_MAP, NO_INSTRUCTIONS } from "./source-map.ts";
import type {
  CanonicalTarget,
  FidelityFailure,
  FidelityManifest,
  FidelityReport,
  ManifestBlock,
  ManifestEntry,
} from "./types.ts";

function sha256(value: string): string {
  return createHash("sha256").update(value).digest("hex");
}

function blockFailure(
  entryId: string,
  target: CanonicalTarget,
  index: number,
  expected: ManifestBlock,
  actual: ManifestBlock
): FidelityFailure | undefined {
  if (expected.kind !== actual.kind) {
    return {
      entryId,
      target,
      blockIndex: index,
      message: `block kind mismatch: expected ${expected.kind}, got ${actual.kind}`,
    };
  }

  if (expected.hash !== actual.hash) {
    return {
      entryId,
      target,
      blockIndex: index,
      message: `text mismatch in ${expected.kind} block`,
    };
  }

  if (expected.kind === "list") {
    const expectedItems = expected.itemHashes ?? [];
    const actualItems = actual.itemHashes ?? [];
    if (expectedItems.length !== actualItems.length) {
      return {
        entryId,
        target,
        blockIndex: index,
        message: `list item count mismatch: expected ${expectedItems.length}, got ${actualItems.length}`,
      };
    }
    for (let itemIndex = 0; itemIndex < expectedItems.length; itemIndex += 1) {
      if (expectedItems[itemIndex] !== actualItems[itemIndex]) {
        return {
          entryId,
          target,
          blockIndex: index,
          message: `list item ${itemIndex} text mismatch`,
        };
      }
      if (expected.itemDepths?.[itemIndex] !== actual.itemDepths?.[itemIndex]) {
        return {
          entryId,
          target,
          blockIndex: index,
          message: `list item ${itemIndex} depth mismatch: expected ${expected.itemDepths?.[itemIndex]}, got ${actual.itemDepths?.[itemIndex]}`,
        };
      }
    }
  }

  if (expected.kind === "quote") {
    if (expected.attributionHash !== actual.attributionHash) {
      return {
        entryId,
        target,
        blockIndex: index,
        message: "quote attribution mismatch",
      };
    }
  }

  return undefined;
}

function compareTargets(
  entryId: string,
  expected: ManifestEntry,
  actualTargets: Partial<Record<CanonicalTarget, ManifestBlock[]>>
): FidelityFailure[] {
  const failures: FidelityFailure[] = [];
  const expectedTargets = expected.targets;

  for (const [target, expectedTarget] of Object.entries(expectedTargets)) {
    const actual = actualTargets[target as CanonicalTarget];
    if (!actual) {
      failures.push({
        entryId,
        target: target as CanonicalTarget,
        message: "missing target on the website",
      });
      continue;
    }

    if (expectedTarget.blocks.length !== actual.length) {
      failures.push({
        entryId,
        target: target as CanonicalTarget,
        message: `block count mismatch: expected ${expectedTarget.blocks.length}, got ${actual.length}`,
      });
    }

    const count = Math.min(expectedTarget.blocks.length, actual.length);
    for (let index = 0; index < count; index += 1) {
      const expectedBlock = expectedTarget.blocks[index];
      const actualBlock = actual[index];
      if (!expectedBlock || !actualBlock) continue;
      const failure = blockFailure(
        entryId,
        target as CanonicalTarget,
        index,
        expectedBlock,
        actualBlock
      );
      if (failure) failures.push(failure);
    }
  }

  for (const target of Object.keys(actualTargets)) {
    if (!(target in expectedTargets)) {
      failures.push({
        entryId,
        target: target as CanonicalTarget,
        message: "target is not present in the handbook source map",
      });
    }
  }

  return failures;
}

export function compareContentToManifest(
  manifest: FidelityManifest,
  entries: HandbookEntry[]
): FidelityReport {
  const failures: FidelityFailure[] = [];
  const entriesById = new Map(entries.map((entry) => [entry.id, entry]));
  let checkedTargets = 0;

  const currentSourceMapHash = sha256(JSON.stringify(HANDBOOK_SOURCE_MAP));
  if (manifest.sourceMapSha256 !== currentSourceMapHash) {
    failures.push({
      entryId: "*",
      target: "manifest",
      message:
        "source map changed without regenerating the fidelity manifest (run npm run handbook:manifest)",
    });
  }

  for (const [entryId, expected] of Object.entries(manifest.entries)) {
    const entry = entriesById.get(entryId);
    if (!entry) {
      failures.push({
        entryId,
        target: "entry",
        message: "entry is missing from the website content",
      });
      continue;
    }

    const expectedPages = [...expected.pages].sort((a, b) => a - b);
    const actualPages = [...entry.pages].sort((a, b) => a - b);
    if (JSON.stringify(expectedPages) !== JSON.stringify(actualPages)) {
      failures.push({
        entryId,
        target: "entry",
        message: `page reference mismatch: expected ${expectedPages.join(", ")}, got ${actualPages.join(", ")}`,
      });
    }

    const canonical = canonicalizeEntry(entry);
    const actualTargets: Partial<Record<CanonicalTarget, ManifestBlock[]>> = {};
    for (const [target, blocks] of canonicalTargets(canonical)) {
      checkedTargets += 1;
      actualTargets[target] = hashTarget(blocks).blocks;
    }

    failures.push(...compareTargets(entryId, expected, actualTargets));
  }

  for (const entry of entries) {
    if (!(entry.id in manifest.entries)) {
      failures.push({
        entryId: entry.id,
        target: "entry",
        message: "entry has no source map entry in the manifest",
      });
    }
  }

  const nullTitles = new Set<string>();
  let checkedAgendaEvents = 0;

  for (const event of AGENDA_SCHEDULE) {
    checkedAgendaEvents += 1;
    const rule = findHandbookRule(event.title, event.date);
    const key = agendaKey(event);
    const expectedId = manifest.agenda[key];

    if (!(key in manifest.agenda)) {
      failures.push({
        entryId: "*",
        target: "agenda",
        message: `agenda event is missing from the manifest: ${key}`,
      });
      continue;
    }

    if (!rule) {
      failures.push({
        entryId: "*",
        target: "agenda",
        message: `agenda event has no handbook rule: ${key}`,
      });
      continue;
    }

    if ((rule.contentId ?? null) !== (expectedId ?? null)) {
      failures.push({
        entryId: rule.contentId ?? event.title,
        target: "agenda",
        message: `agenda mapping mismatch for ${key}: expected ${expectedId ?? "null"}, got ${rule.contentId ?? "null"}`,
      });
    }

    if (rule.contentId === null) nullTitles.add(event.title);
  }

  const approvedNulls = new Set(NO_INSTRUCTIONS);
  for (const title of nullTitles) {
    if (!approvedNulls.has(title)) {
      failures.push({
        entryId: title,
        target: "agenda",
        message: "new activity without handbook instructions is not approved",
      });
    }
  }
  for (const title of approvedNulls) {
    if (!nullTitles.has(title)) {
      failures.push({
        entryId: title,
        target: "agenda",
        message:
          "approved no-instruction activity no longer resolves to a null rule",
      });
    }
  }

  return {
    failures,
    checkedEntries: entries.length,
    checkedTargets,
    checkedAgendaEvents,
  };
}
