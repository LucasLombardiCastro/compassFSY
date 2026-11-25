import { createHash } from "node:crypto";

import type {
  HandbookBlock,
  HandbookEntry,
  HandbookListItem,
  HandbookRole,
} from "../types.ts";
import { normalizeHandbookText } from "./normalize.ts";
import type {
  CanonicalBlock,
  CanonicalEntry,
  CanonicalTarget,
  ManifestBlock,
  ManifestTarget,
} from "./types.ts";

const ROLE_ORDER: HandbookRole[] = [
  "CONSULTANTS",
  "ASSISTANT_COORDINATOR",
  "COORDINATOR",
  "DIRECTOR",
];

function listItemText(item: HandbookListItem): string {
  return typeof item === "string" ? item : item.text;
}

function listItemDepth(item: HandbookListItem): number {
  return typeof item === "string" ? 0 : (item.depth ?? 0);
}

function canonicalBlock(block: HandbookBlock): CanonicalBlock | undefined {
  switch (block.kind) {
    case "subheading":
      return { kind: "subheading", text: normalizeHandbookText(block.text) };
    case "paragraph":
      return { kind: "paragraph", text: normalizeHandbookText(block.text) };
    case "note":
      return { kind: "note", text: normalizeHandbookText(block.text) };
    case "quote":
      return {
        kind: "quote",
        text: normalizeHandbookText(block.text),
        ...(block.attribution
          ? { attribution: normalizeHandbookText(block.attribution) }
          : {}),
      };
    case "list": {
      const items = block.items
        .map((item) => ({
          text: normalizeHandbookText(listItemText(item)),
          depth: listItemDepth(item),
        }))
        .filter((item) => item.text.length > 0);
      return items.length > 0 ? { kind: "list", items } : undefined;
    }
  }
}

export function canonicalizeEntry(entry: HandbookEntry): CanonicalEntry {
  const result: CanonicalEntry = {};

  const overview = (entry.overview ?? [])
    .map(canonicalBlock)
    .filter((block): block is CanonicalBlock => Boolean(block));
  if (overview.length > 0) result.overview = overview;

  for (const role of ROLE_ORDER) {
    const section = entry.sections[role];
    if (!section) continue;
    const blocks = section.blocks
      .map(canonicalBlock)
      .filter((block): block is CanonicalBlock => Boolean(block));
    if (blocks.length > 0) result[role] = blocks;
  }

  return result;
}

export function canonicalBlockText(block: CanonicalBlock): string {
  switch (block.kind) {
    case "subheading":
    case "paragraph":
    case "note":
      return block.text;
    case "quote":
      return block.attribution
        ? `${block.text}\n${block.attribution}`
        : block.text;
    case "list":
      return block.items.map((item) => `${item.depth}:${item.text}`).join("\n");
  }
}

function sha256(value: string): string {
  return createHash("sha256").update(value).digest("hex");
}

function hashBlock(block: CanonicalBlock): ManifestBlock {
  if (block.kind === "list") {
    return {
      kind: "list",
      hash: sha256(canonicalBlockText(block)),
      itemHashes: block.items.map((item) => sha256(item.text)),
      itemDepths: block.items.map((item) => item.depth),
    };
  }

  if (block.kind === "quote") {
    return {
      kind: "quote",
      hash: sha256(canonicalBlockText(block)),
      ...(block.attribution
        ? { attributionHash: sha256(block.attribution) }
        : {}),
    };
  }

  return {
    kind: block.kind,
    hash: sha256(block.text),
  };
}

export function hashTarget(blocks: CanonicalBlock[]): ManifestTarget {
  const text = blocks.map(canonicalBlockText).join("\n\n");
  return {
    blocks: blocks.map(hashBlock),
    textHash: sha256(text),
  };
}

export function canonicalTargets(
  entry: CanonicalEntry
): Array<[CanonicalTarget, CanonicalBlock[]]> {
  const targets: Array<[CanonicalTarget, CanonicalBlock[]]> = [];
  if (entry.overview) targets.push(["overview", entry.overview]);
  for (const role of ROLE_ORDER) {
    const blocks = entry[role];
    if (blocks) targets.push([role, blocks]);
  }
  return targets;
}

export function hashEntry(entry: HandbookEntry) {
  const canonical = canonicalizeEntry(entry);
  const targets: Partial<Record<CanonicalTarget, ManifestTarget>> = {};
  for (const [target, blocks] of canonicalTargets(canonical)) {
    targets[target] = hashTarget(blocks);
  }
  return targets;
}
