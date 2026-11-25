import type { HandbookBlock, HandbookEntry, HandbookRole } from "../types.ts";
import { normalizeForMatch } from "./normalize.ts";
import { ROLE_HEADINGS, roleForHeading } from "./source-map.ts";
import type {
  CanonicalBlock,
  CanonicalListItem,
  CanonicalTarget,
  EntrySource,
  ManualSnapshot,
  SnapshotBlock,
  SourceAnchor,
  SourceSlice,
} from "./types.ts";

interface BlockRef {
  page: number;
  blockIndex: number;
  globalIndex: number;
  block: SnapshotBlock;
}

function flattenBlocks(snapshot: ManualSnapshot): BlockRef[] {
  const refs: BlockRef[] = [];
  for (const page of snapshot.pages) {
    for (let blockIndex = 0; blockIndex < page.blocks.length; blockIndex += 1) {
      const block = page.blocks[blockIndex];
      if (!block) continue;
      refs.push({
        page: page.index,
        blockIndex,
        globalIndex: page.index * 10_000 + blockIndex,
        block,
      });
    }
  }
  return refs;
}

function anchorMatches(text: string, anchor: SourceAnchor): boolean {
  const normalizedText = normalizeForMatch(text);
  const normalizedAnchor = normalizeForMatch(anchor.text);
  return normalizedText.startsWith(normalizedAnchor);
}

function findAnchor(
  refs: BlockRef[],
  anchor: SourceAnchor,
  fromIndex: number,
  errorContext: string
): number {
  for (let index = fromIndex; index < refs.length; index += 1) {
    const ref = refs[index];
    if (!ref || ref.page !== anchor.page) continue;
    if (anchorMatches(ref.block.text, anchor)) return index;
  }

  throw new Error(
    `[handbook] ${errorContext}: could not find anchor "${anchor.text}" on page ${anchor.page}`
  );
}

function isSentenceEnd(text: string): boolean {
  return /[.!?;:]$/.test(text.trim());
}

function mergeContinuations(blocks: BlockRef[]): BlockRef[] {
  const merged: BlockRef[] = [];
  for (const ref of blocks) {
    const previous = merged.at(-1);
    if (!previous) {
      merged.push({ ...ref });
      continue;
    }

    const previousText = previous.block.text;
    const nextText = ref.block.text;
    const continues =
      /^[a-zà-ÿ]/.test(nextText.trimStart()) && !isSentenceEnd(previousText);

    if (
      continues &&
      (previous.block.kind === "paragraph" ||
        previous.block.kind === "list-item") &&
      ref.block.kind === "paragraph"
    ) {
      previous.block = {
        ...previous.block,
        text: `${previousText} ${nextText}`,
      };
      continue;
    }

    merged.push({ ...ref });
  }
  return merged;
}

function extractSlice(
  snapshot: ManualSnapshot,
  slice: SourceSlice,
  errorContext: string
): BlockRef[] {
  const allRefs = flattenBlocks(snapshot);
  const startIndex = findAnchor(allRefs, slice.start, 0, errorContext);
  const endPage = slice.endPage ?? slice.start.page;
  const endIndex = slice.end
    ? findAnchor(allRefs, slice.end, startIndex + 1, errorContext)
    : allRefs.findIndex((ref) => ref.page > endPage);

  const resolvedEnd = endIndex === -1 ? allRefs.length : endIndex;
  let refs = allRefs.slice(startIndex, resolvedEnd);

  if (
    !slice.includeStartHeading &&
    refs[0]?.block.kind === "heading" &&
    !roleForHeading(refs[0].block.text)
  ) {
    refs = refs.slice(1);
  }

  if (slice.includeHeadings === false) {
    refs = refs.filter(
      (ref) => ref.block.kind !== "heading" || roleForHeading(ref.block.text)
    );
  }

  return mergeContinuations(refs);
}

function toListBlock(items: CanonicalListItem[]): CanonicalBlock {
  return {
    kind: "list",
    items: items.map((item) => ({ text: item.text, depth: item.depth })),
  };
}

function addBlock(
  target: CanonicalTarget,
  block: CanonicalBlock,
  output: Map<CanonicalTarget, CanonicalBlock[]>
) {
  const blocks = output.get(target) ?? [];
  blocks.push(block);
  output.set(target, blocks);
}

function convertSlice(
  refs: BlockRef[],
  slice: SourceSlice,
  output: Map<CanonicalTarget, CanonicalBlock[]>
) {
  let currentTarget: CanonicalTarget = slice.target ?? "CONSULTANTS";
  let targetResolved =
    Boolean(slice.target) || slice.defaultTarget !== undefined;
  if (slice.target) currentTarget = slice.target;
  else if (slice.defaultTarget) currentTarget = slice.defaultTarget;

  const pendingHeadings: CanonicalBlock[] = [];
  let listItems: CanonicalListItem[] = [];

  const flushList = () => {
    if (listItems.length === 0) return;
    addBlock(currentTarget, toListBlock(listItems), output);
    listItems = [];
  };

  const flushPending = (target: CanonicalTarget) => {
    for (const heading of pendingHeadings) {
      addBlock(target, heading, output);
    }
    pendingHeadings.length = 0;
  };

  for (const ref of refs) {
    const block = ref.block;

    if (block.kind === "heading") {
      const role = roleForHeading(block.text);
      if (role) {
        flushList();
        if (slice.target) {
          // Forced-target slices drop role headings entirely.
          continue;
        }
        currentTarget = role;
        targetResolved = true;
        flushPending(role);
        continue;
      }

      if (slice.includeHeadings === false) continue;

      const heading: CanonicalBlock = {
        kind: "subheading",
        text: block.text,
      };

      if (!targetResolved) {
        pendingHeadings.push(heading);
      } else {
        flushList();
        addBlock(currentTarget, heading, output);
      }
      continue;
    }

    if (!targetResolved) {
      currentTarget = slice.defaultTarget ?? "CONSULTANTS";
      targetResolved = true;
      flushPending(currentTarget);
    }

    if (block.kind === "list-item") {
      listItems.push({
        text: block.text,
        depth: block.depth ?? 0,
      });
      continue;
    }

    flushList();

    if (block.kind === "quote") {
      addBlock(
        currentTarget,
        {
          kind: "quote",
          text: block.text,
          ...(block.attribution ? { attribution: block.attribution } : {}),
        },
        output
      );
      continue;
    }

    if (block.kind === "note") {
      addBlock(currentTarget, { kind: "note", text: block.text }, output);
      continue;
    }

    addBlock(currentTarget, { kind: "paragraph", text: block.text }, output);
  }

  flushList();

  if (!targetResolved) {
    currentTarget = slice.defaultTarget ?? "CONSULTANTS";
    flushPending(currentTarget);
  } else if (pendingHeadings.length > 0) {
    flushPending(currentTarget);
  }
}

function toHandbookBlock(block: CanonicalBlock): HandbookBlock {
  switch (block.kind) {
    case "list":
      return { kind: "list", items: block.items };
    case "quote":
      return {
        kind: "quote",
        text: block.text,
        ...(block.attribution ? { attribution: block.attribution } : {}),
      };
    case "subheading":
    case "paragraph":
    case "note":
      return { kind: block.kind, text: block.text };
  }
}

function buildEntryFromSource(
  snapshot: ManualSnapshot,
  source: EntrySource,
  existing: HandbookEntry
): HandbookEntry {
  const output = new Map<CanonicalTarget, CanonicalBlock[]>();
  const pages = new Set<number>();

  for (const [index, slice] of source.slices.entries()) {
    const refs = extractSlice(
      snapshot,
      slice,
      `${source.entryId} slice ${index + 1}`
    );
    for (const ref of refs) pages.add(ref.page);
    convertSlice(refs, slice, output);
  }

  const overview = output.get("overview");
  const sections: Partial<
    Record<HandbookRole, { heading: string; blocks: HandbookBlock[] }>
  > = {};

  const roleOrder: HandbookRole[] = [
    "CONSULTANTS",
    "ASSISTANT_COORDINATOR",
    "COORDINATOR",
    "DIRECTOR",
  ];

  for (const role of roleOrder) {
    const blocks = output.get(role);
    if (!blocks || blocks.length === 0) continue;
    sections[role] = {
      heading: ROLE_HEADINGS[role],
      blocks: blocks.map(toHandbookBlock),
    };
  }

  return {
    id: existing.id,
    title: existing.title,
    pages: [...pages].sort((a, b) => a - b),
    ...(overview && overview.length > 0
      ? { overview: overview.map(toHandbookBlock) }
      : {}),
    sections,
  };
}

export function buildAllEntries(
  snapshot: ManualSnapshot,
  sources: Record<string, EntrySource>,
  existingEntries: HandbookEntry[]
): HandbookEntry[] {
  const missing = existingEntries.filter((entry) => !sources[entry.id]);
  if (missing.length > 0) {
    throw new Error(
      `[handbook] missing source map for: ${missing.map((entry) => entry.id).join(", ")}`
    );
  }

  return existingEntries.map((entry) => {
    const source = sources[entry.id];
    if (!source) throw new Error(`[handbook] missing source for ${entry.id}`);
    return buildEntryFromSource(snapshot, source, entry);
  });
}
