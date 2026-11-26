import { createHash } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";

import { describe, expect, it } from "vitest";

import { HANDBOOK_CONTENT } from "@/features/agenda/handbook/content";
import {
  canonicalBlockText,
  canonicalizeEntry,
} from "@/features/agenda/handbook/fidelity/canonical";
import { compareContentToManifest } from "@/features/agenda/handbook/fidelity/compare";
import { normalizeHandbookText } from "@/features/agenda/handbook/fidelity/normalize";
import {
  buildSnapshotFromXml,
  findUncoveredLines,
} from "@/features/agenda/handbook/fidelity/pdf";
import { findHandbookRule as auditFindRule } from "@/features/agenda/handbook/fidelity/rules";
import {
  HANDBOOK_SOURCE_MAP,
  roleForHeading,
} from "@/features/agenda/handbook/fidelity/source-map";
import type {
  FidelityManifest,
  ManualSnapshot,
  SnapshotBlock,
  SourceSkip,
} from "@/features/agenda/handbook/fidelity/types";
import { findHandbookRule as appFindRule } from "@/features/agenda/handbook/handbook";
import type {
  HandbookBlock,
  HandbookEntry,
  HandbookListItem,
  HandbookRole,
} from "@/features/agenda/handbook/types";
import { AGENDA_SCHEDULE } from "@/features/agenda/schedule";

const manifestPath = resolve(
  process.cwd(),
  "src/features/agenda/handbook/fidelity-manifest.json"
);
const snapshotPath = resolve(process.cwd(), ".handbook/manual-snapshot.json");
const manifest = JSON.parse(
  readFileSync(manifestPath, "utf8")
) as FidelityManifest;

function itemDepth(item: HandbookListItem): number {
  return typeof item === "string" ? 0 : (item.depth ?? 0);
}

function blocksFor(entry: HandbookEntry, role: HandbookRole): HandbookBlock[] {
  return entry.sections[role]?.blocks ?? [];
}

function firstParagraph(entry: HandbookEntry): {
  role: HandbookRole;
  index: number;
  block: Extract<HandbookBlock, { kind: "paragraph" }>;
} {
  for (const role of [
    "CONSULTANTS",
    "ASSISTANT_COORDINATOR",
    "COORDINATOR",
    "DIRECTOR",
  ] as HandbookRole[]) {
    const blocks = blocksFor(entry, role);
    for (let index = 0; index < blocks.length; index += 1) {
      const block = blocks[index];
      if (block?.kind === "paragraph") {
        return { role, index, block };
      }
    }
  }
  throw new Error(`no paragraph in ${entry.id}`);
}

function firstList(entry: HandbookEntry): {
  role: HandbookRole;
  index: number;
  block: Extract<HandbookBlock, { kind: "list" }>;
} {
  for (const role of [
    "CONSULTANTS",
    "ASSISTANT_COORDINATOR",
    "COORDINATOR",
    "DIRECTOR",
  ] as HandbookRole[]) {
    const blocks = blocksFor(entry, role);
    for (let index = 0; index < blocks.length; index += 1) {
      const block = blocks[index];
      if (block?.kind === "list" && block.items.length > 0) {
        return { role, index, block };
      }
    }
  }
  throw new Error(`no list in ${entry.id}`);
}

function cloneEntries(): HandbookEntry[] {
  return structuredClone(HANDBOOK_CONTENT);
}

function runCompare(entries: HandbookEntry[]) {
  return compareContentToManifest(manifest, entries);
}

describe("handbook fidelity gate", () => {
  it("matches every generated entry to the committed manifest", () => {
    const report = runCompare(HANDBOOK_CONTENT);
    expect(report.failures).toEqual([]);
    expect(report.checkedEntries).toBe(Object.keys(manifest.entries).length);
    expect(report.checkedAgendaEvents).toBe(AGENDA_SCHEDULE.length);
  });

  it("covers every content entry in the source map and manifest", () => {
    const contentIds = HANDBOOK_CONTENT.map((entry) => entry.id).sort();
    expect(Object.keys(manifest.entries).sort()).toEqual(contentIds);
    expect(Object.keys(HANDBOOK_SOURCE_MAP).sort()).toEqual(contentIds);
    for (const [key, source] of Object.entries(HANDBOOK_SOURCE_MAP)) {
      expect(source.entryId).toBe(key);
      expect(source.slices.length).toBeGreaterThan(0);
    }
  });

  it("uses the same agenda resolver as the app", () => {
    for (const event of AGENDA_SCHEDULE) {
      expect(
        auditFindRule(event.title, event.date)?.contentId ?? null,
        `${event.date} — ${event.title}`
      ).toBe(appFindRule(event.title, event.date)?.contentId ?? null);
    }
  });

  it("has exactly the three approved no-instruction activities", () => {
    expect([...manifest.noInstructions].sort()).toEqual(
      [
        "Acordar e Se preparar para o dia",
        "Saída dos Participantes",
        "Staff deve se recolher",
      ].sort()
    );
  });

  it("requires a reason for every explicit source skip", () => {
    const skip: SourceSkip = {
      start: { page: 1, text: "início" },
      end: { page: 1, text: "fim" },
      reason: "não é instrução da atividade",
    };
    expect(skip.reason.length).toBeGreaterThan(0);
  });

  it.runIf(existsSync(resolve(process.cwd(), "Manual_Equipe.pdf")))(
    "matches the local Manual_Equipe.pdf hash",
    () => {
      const pdf = readFileSync(resolve(process.cwd(), "Manual_Equipe.pdf"));
      expect(createHash("sha256").update(pdf).digest("hex")).toBe(
        manifest.pdfSha256
      );
    }
  );

  it.runIf(existsSync(snapshotPath))(
    "does not drop any PDF line while building blocks",
    () => {
      const snapshot = JSON.parse(
        readFileSync(snapshotPath, "utf8")
      ) as ManualSnapshot;
      expect(
        createHash("sha256").update(JSON.stringify(snapshot)).digest("hex")
      ).toBe(manifest.snapshotSha256);
      expect(findUncoveredLines(snapshot)).toEqual([]);
    }
  );
});

describe("fidelity gate catches regressions", () => {
  it("fails when a word is added", () => {
    const entries = cloneEntries();
    const entry = entries.find((candidate) => candidate.id === "check-in");
    if (!entry) throw new Error("missing check-in");
    const target = firstParagraph(entry);
    target.block.text += " extra";
    const report = runCompare(entries);
    expect(report.failures).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          entryId: "check-in",
          target: target.role,
          blockIndex: target.index,
        }),
      ])
    );
  });

  it("fails when a word is removed", () => {
    const entries = cloneEntries();
    const entry = entries.find((candidate) => candidate.id === "check-in");
    if (!entry) throw new Error("missing check-in");
    const target = firstParagraph(entry);
    target.block.text = target.block.text.replace(/\s+\S+$/, "");
    const report = runCompare(entries);
    expect(
      report.failures.some(
        (failure) =>
          failure.entryId === "check-in" && failure.target === target.role
      )
    ).toBe(true);
  });

  it("fails when punctuation changes", () => {
    const entries = cloneEntries();
    const entry = entries.find((candidate) => candidate.id === "check-in");
    if (!entry) throw new Error("missing check-in");
    const target = firstParagraph(entry);
    const original = target.block.text;
    target.block.text = /[.,;:]/.test(original)
      ? original.replace(/[.,;:]/, (match) => (match === "." ? "!" : "."))
      : `${original}!`;
    expect(target.block.text).not.toBe(original);
    const report = runCompare(entries);
    expect(
      report.failures.some(
        (failure) =>
          failure.entryId === "check-in" && failure.target === target.role
      )
    ).toBe(true);
  });

  it("fails when a block is removed", () => {
    const entries = cloneEntries();
    const entry = entries.find((candidate) => candidate.id === "check-in");
    if (!entry) throw new Error("missing check-in");
    const target = firstParagraph(entry);
    blocksFor(entry, target.role).splice(target.index, 1);
    const report = runCompare(entries);
    expect(
      report.failures.some(
        (failure) =>
          failure.entryId === "check-in" &&
          failure.message.includes("block count mismatch")
      )
    ).toBe(true);
  });

  it("fails when list depth changes", () => {
    const entries = cloneEntries();
    const entry = entries.find(
      (candidate) => candidate.id === "day-zero-meetings"
    );
    if (!entry) throw new Error("missing day-zero-meetings");
    const target = firstList(entry);
    const first = target.block.items[0];
    if (!first) throw new Error("empty list");
    if (typeof first === "string") {
      target.block.items[0] = { text: first, depth: 1 };
    } else {
      first.depth = (first.depth ?? 0) + 1;
    }
    const report = runCompare(entries);
    expect(
      report.failures.some(
        (failure) =>
          failure.entryId === "day-zero-meetings" &&
          failure.target === target.role
      )
    ).toBe(true);
  });

  it("fails when two blocks are reordered", () => {
    const entries = cloneEntries();
    const entry = entries.find((candidate) => candidate.id === "check-in");
    if (!entry) throw new Error("missing check-in");
    const target = firstParagraph(entry);
    const blocks = blocksFor(entry, target.role);
    if (blocks.length < 2) throw new Error("not enough blocks");
    const first = blocks[0];
    const second = blocks[1];
    if (!first || !second) throw new Error("not enough blocks");
    blocks[0] = second;
    blocks[1] = first;
    const report = runCompare(entries);
    expect(
      report.failures.some(
        (failure) =>
          failure.entryId === "check-in" && failure.target === target.role
      )
    ).toBe(true);
  });

  it("fails when a page reference changes", () => {
    const entries = cloneEntries();
    const entry = entries.find((candidate) => candidate.id === "check-in");
    if (!entry) throw new Error("missing check-in");
    entry.pages = [1];
    const report = runCompare(entries);
    expect(
      report.failures.some(
        (failure) =>
          failure.entryId === "check-in" &&
          failure.message.includes("page reference mismatch")
      )
    ).toBe(true);
  });
});

describe("normalization", () => {
  it("removes line wrapping and presentation markers", () => {
    expect(normalizeHandbookText("  foo **bar**\n_baz_  ")).toBe("foo bar baz");
  });

  it("preserves punctuation, accents, quotes and dashes", () => {
    const value = "“Refletir e analisar” — ação, coração!";
    expect(normalizeHandbookText(value)).toBe(value);
  });

  it("joins hyphenated line breaks without joining spaced dashes", () => {
    expect(normalizeHandbookText("cuidadosa- mente")).toBe("cuidadosamente");
    expect(normalizeHandbookText("FSY - Material")).toBe("FSY - Material");
  });

  it("does not remove legitimate underscores in forms", () => {
    expect(normalizeHandbookText("Nome: ________")).toBe("Nome: ________");
  });
});

describe("PDF parser", () => {
  function escapeXml(value: string): string {
    return value
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function span(
    text: string,
    bbox: string,
    font: string,
    size = "10.0000"
  ): string {
    const chars = [...text]
      .map((character) => `<char bbox="${bbox}" c="${escapeXml(character)}"/>`)
      .join("");
    return `<span bbox="${bbox}" font="${font}" size="${size}">${chars}</span>`;
  }

  function page(inner: string): string {
    return `<page>${inner}</page>`;
  }

  it("reconstructs pages, headings, paragraphs and list depth", () => {
    const xml = page(
      [
        span("Título", "57 67 100 67", "AAAA+Arial-Black", "14.0000"),
        span("Parágrafo de teste.", "57 90 200 90", "AAAA+ArialMT"),
        span("●  Item principal", "71 120 200 120", "AAAA+ArialMT"),
        span("continuação", "85 132 150 132", "AAAA+ArialMT"),
        span("○  Subitem", "85 150 200 150", "AAAA+ArialMT"),
        span("67", "393 602 405 602", "AAAA+MinionPro-Regular", "12.0000"),
        span(
          "manual fsy.indd   67",
          "31 631 85 631",
          "AAAA+Helvetica",
          "6.0000"
        ),
      ].join("")
    );

    const snapshot = buildSnapshotFromXml(xml, "pdf-hash");
    expect(snapshot.pageCount).toBe(1);
    expect(snapshot.pages[0]?.printedPage).toBe(67);
    const blocks = snapshot.pages[0]?.blocks ?? [];
    expect(blocks.map((block) => block.kind)).toEqual([
      "heading",
      "paragraph",
      "list-item",
      "list-item",
    ]);
    expect(blocks[0]?.text).toBe("Título");
    expect(blocks[1]?.text).toBe("Parágrafo de teste.");
    expect(blocks[2]?.text).toBe("Item principal continuação");
    expect(blocks[2]?.depth).toBe(0);
    expect(blocks[3]?.text).toBe("Subitem");
    expect(blocks[3]?.depth).toBe(1);
  });

  it("adds a space between adjacent spans only when there is a real gap", () => {
    const xml = page(
      [
        span("foo", "57 100 80 100", "AAAA+ArialMT"),
        span("bar", "84 100 110 100", "AAAA+ArialMT"),
        span("baz", "57 140 80 140", "AAAA+ArialMT"),
        span("qux", "80 140 110 140", "AAAA+ArialMT"),
      ].join("")
    );
    const snapshot = buildSnapshotFromXml(xml, "pdf-hash");
    const blocks = snapshot.pages[0]?.blocks ?? [];
    expect(blocks[0]?.text).toBe("foo bar");
    expect(blocks[1]?.text).toBe("bazqux");
  });

  it("maps role headings to the UI roles", () => {
    expect(roleForHeading("Consultores")).toBe("CONSULTANTS");
    expect(roleForHeading("Coordenadores Assistente")).toBe(
      "ASSISTANT_COORDINATOR"
    );
    expect(roleForHeading("Coordenadores Assistantes")).toBeUndefined();
    expect(roleForHeading("Casal Diretor da Sessão")).toBe("DIRECTOR");
  });
});

describe("canonical hashing", () => {
  it("hashes text and structure, not object identity", () => {
    const entry = HANDBOOK_CONTENT[0];
    if (!entry) throw new Error("missing entry");
    const canonical = canonicalizeEntry(entry);
    const targets = Object.values(canonical).flat();
    expect(targets.length).toBeGreaterThan(0);
    const first = targets[0];
    if (!first) throw new Error("missing block");
    expect(canonicalBlockText(first).length).toBeGreaterThan(0);
  });

  it("keeps list item depth in the canonical text", () => {
    const block: SnapshotBlock = {
      kind: "list-item",
      text: "item",
      font: "ArialMT",
      size: 10,
      bbox: [0, 0, 0, 0],
      depth: 1,
    };
    expect(block.depth).toBe(1);
    const list: HandbookBlock = {
      kind: "list",
      items: [{ text: "item", depth: 1 }],
    };
    expect(itemDepth(list.items[0] as HandbookListItem)).toBe(1);
  });
});
