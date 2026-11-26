import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";

import { normalizeForMatch } from "./normalize.ts";
import type {
  ManualSnapshot,
  SnapshotBlock,
  SnapshotLine,
  SnapshotPage,
} from "./types.ts";

interface RawSpan {
  text: string;
  font: string;
  size: number;
  bbox: [number, number, number, number];
}

const HEADING_FONT_MARKERS = [
  "Arial-Black",
  "Arial-BoldItalicMT",
  "LucidaSans-Demi",
  "Georgia-Bold",
  "BaskervilleURW-Bol",
];

const FOOTER_FONT_MARKERS = ["Helvetica"];

function decodeXml(value: string): string {
  return value
    .replace(/&#x([0-9a-f]+);/gi, (_, hex: string) =>
      String.fromCodePoint(Number.parseInt(hex, 16))
    )
    .replace(/&#(\d+);/g, (_, dec: string) =>
      String.fromCodePoint(Number.parseInt(dec, 10))
    )
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&amp;/g, "&");
}

function parseAttributes(source: string): Record<string, string> {
  const attributes: Record<string, string> = {};
  const pattern = /([a-zA-Z:-]+)="([^"]*)"/g;
  let match: RegExpExecArray | null;
  while ((match = pattern.exec(source)) !== null) {
    const key = match[1];
    const value = match[2];
    if (key && value !== undefined) attributes[key] = decodeXml(value);
  }
  return attributes;
}

function parseBbox(
  value: string | undefined
): [number, number, number, number] {
  if (!value) return [0, 0, 0, 0];
  const parts = value.trim().split(/\s+/).map(Number);
  return [parts[0] ?? 0, parts[1] ?? 0, parts[2] ?? 0, parts[3] ?? 0];
}

function stripFontPrefix(font: string): string {
  return font.includes("+") ? font.slice(font.indexOf("+") + 1) : font;
}

function parseRawSpans(xml: string): RawSpan[][] {
  const pages: RawSpan[][] = [];
  const pagePattern = /<page>([\s\S]*?)<\/page>/g;
  let pageMatch: RegExpExecArray | null;

  while ((pageMatch = pagePattern.exec(xml)) !== null) {
    const pageXml = pageMatch[1] ?? "";
    const spans: RawSpan[] = [];
    const spanPattern = /<span\b([^>]*)>([\s\S]*?)<\/span>/g;
    let spanMatch: RegExpExecArray | null;

    while ((spanMatch = spanPattern.exec(pageXml)) !== null) {
      const attributes = parseAttributes(spanMatch[1] ?? "");
      const body = spanMatch[2] ?? "";
      const charPattern = /<char\b([^>]*?)\/?>/g;
      let charMatch: RegExpExecArray | null;
      let text = "";

      while ((charMatch = charPattern.exec(body)) !== null) {
        const charAttributes = parseAttributes(charMatch[1] ?? "");
        text += charAttributes.c ?? "";
      }

      if (text.length === 0) continue;

      spans.push({
        text,
        font: stripFontPrefix(attributes.font ?? ""),
        size: Number.parseFloat(attributes.size ?? "0") || 0,
        bbox: parseBbox(attributes.bbox),
      });
    }

    pages.push(spans);
  }

  return pages;
}

function isFooterLine(line: SnapshotLine): boolean {
  const bottom = line.bbox[1] > 590;
  if (line.text.includes("manual fsy.indd")) return true;
  if (FOOTER_FONT_MARKERS.some((font) => line.font.startsWith(font))) {
    return line.size <= 8 || bottom;
  }
  if (bottom && /^\d{1,3}$/.test(line.text.trim())) return true;
  if (
    line.bbox[1] < 80 &&
    line.font.includes("Arial-BoldMT") &&
    line.size <= 11 &&
    line.text.includes("Atividades da Conferência")
  ) {
    return true;
  }
  return false;
}

function buildLines(spans: RawSpan[]): SnapshotLine[] {
  const sorted = [...spans].sort((a, b) => {
    const y = a.bbox[1] - b.bbox[1];
    return Math.abs(y) > 2 ? y : a.bbox[0] - b.bbox[0];
  });

  const lines: SnapshotLine[] = [];

  for (const span of sorted) {
    const current = lines.at(-1);
    if (current && Math.abs(current.bbox[1] - span.bbox[1]) <= 2) {
      current.spans.push(span);
      current.text += span.text;
      current.bbox = [
        Math.min(current.bbox[0], span.bbox[0]),
        Math.min(current.bbox[1], span.bbox[1]),
        Math.max(current.bbox[2], span.bbox[2]),
        Math.max(current.bbox[3], span.bbox[3]),
      ];
      if (span.size > current.size) {
        current.size = span.size;
        current.font = span.font;
      }
      continue;
    }

    lines.push({
      text: span.text,
      font: span.font,
      size: span.size,
      bbox: [...span.bbox] as [number, number, number, number],
      spans: [span],
    });
  }

  for (const line of lines) {
    line.spans.sort((a, b) => a.bbox[0] - b.bbox[0]);
    let text = "";
    let previous: RawSpan | undefined;
    for (const span of line.spans) {
      if (
        previous &&
        span.bbox[0] - previous.bbox[2] > 2 &&
        !/\s$/.test(text) &&
        !/^\s/.test(span.text)
      ) {
        text += " ";
      }
      text += span.text;
      previous = span;
    }
    line.text = text;
  }

  return lines;
}

function isHeading(line: SnapshotLine): boolean {
  if (line.font.includes("Arial-BoldItalicMT") && line.size >= 10) return true;
  if (line.size < 12) return false;
  return (
    HEADING_FONT_MARKERS.some((marker) => line.font.includes(marker)) ||
    (line.font.includes("Bold") && line.size >= 14)
  );
}

function headingLevel(size: number): number {
  if (size >= 15) return 1;
  if (size >= 13.5) return 2;
  if (size >= 11.5) return 3;
  return 4;
}

function isItalic(line: SnapshotLine): boolean {
  return line.font.includes("Italic");
}

function isAttribution(line: SnapshotLine): boolean {
  return line.font.includes("Bold") && line.size <= 9;
}

function cleanLineText(text: string): string {
  return text.replace(/\s+/g, " ").trim();
}

function bulletInfo(
  line: SnapshotLine
): { marker: string; depth: number; text: string } | undefined {
  const match = /^([●○•◦▪])\s*/.exec(line.text.trimStart());
  if (!match) return undefined;

  const marker = match[1] ?? "";
  const depth =
    marker === "○" || marker === "◦"
      ? 1
      : line.bbox[0] >= 100
        ? 2
        : line.bbox[0] >= 90
          ? 1
          : 0;

  return {
    marker,
    depth,
    text: cleanLineText(line.text.replace(/^([●○•◦▪])\s*/, "")),
  };
}

function joinText(left: string, right: string): string {
  if (!left) return right;
  if (!right) return left;
  if (left.endsWith("-")) return left + right;
  return `${left} ${right}`;
}

function buildBlocksFromLines(input: SnapshotLine[]): SnapshotBlock[] {
  const lines = input.filter((line) => !isFooterLine(line));
  const blocks: SnapshotBlock[] = [];

  let paragraph: SnapshotLine[] = [];
  let listItem: SnapshotBlock | undefined;
  let listItemLastY = 0;
  let listItemX = 0;
  let headingLastY = 0;

  const flushParagraph = () => {
    if (paragraph.length === 0) return;
    const first = paragraph[0];
    if (!first) {
      paragraph = [];
      return;
    }
    const text = paragraph
      .map((line) => cleanLineText(line.text))
      .reduce(joinText, "");
    const italic = paragraph.every((line) => isItalic(line));
    const isNote = text.startsWith("Observação:");
    blocks.push({
      kind: isNote ? "note" : italic ? "quote" : "paragraph",
      text,
      font: first.font,
      size: first.size,
      bbox: [...first.bbox] as [number, number, number, number],
    });
    paragraph = [];
  };

  const flushListItem = () => {
    if (!listItem) return;
    blocks.push(listItem);
    listItem = undefined;
    listItemLastY = 0;
    listItemX = 0;
  };

  for (const line of lines) {
    if (isHeading(line)) {
      flushParagraph();
      flushListItem();
      const previous = blocks.at(-1);
      if (
        previous?.kind === "heading" &&
        Math.abs(previous.size - line.size) < 0.1 &&
        line.bbox[1] - headingLastY <= 22
      ) {
        previous.text = joinText(previous.text, cleanLineText(line.text));
        previous.bbox = [
          Math.min(previous.bbox[0], line.bbox[0]),
          Math.min(previous.bbox[1], line.bbox[1]),
          Math.max(previous.bbox[2], line.bbox[2]),
          Math.max(previous.bbox[3], line.bbox[3]),
        ];
        headingLastY = line.bbox[1];
      } else {
        blocks.push({
          kind: "heading",
          text: cleanLineText(line.text),
          font: line.font,
          size: line.size,
          bbox: [...line.bbox] as [number, number, number, number],
          level: headingLevel(line.size),
        });
        headingLastY = line.bbox[1];
      }
      continue;
    }

    const bullet = bulletInfo(line);
    if (bullet) {
      flushParagraph();
      flushListItem();
      listItem = {
        kind: "list-item",
        text: bullet.text,
        font: line.font,
        size: line.size,
        bbox: [...line.bbox] as [number, number, number, number],
        depth: bullet.depth,
      };
      listItemLastY = line.bbox[1];
      listItemX = line.bbox[0];
      continue;
    }

    if (listItem) {
      const previous = listItem;
      const gap = line.bbox[1] - listItemLastY;
      if (gap <= 20 && line.bbox[0] >= listItemX - 2 && !isAttribution(line)) {
        previous.text = joinText(previous.text, cleanLineText(line.text));
        previous.bbox = [
          Math.min(previous.bbox[0], line.bbox[0]),
          Math.min(previous.bbox[1], line.bbox[1]),
          Math.max(previous.bbox[2], line.bbox[2]),
          Math.max(previous.bbox[3], line.bbox[3]),
        ];
        listItemLastY = line.bbox[1];
        continue;
      }
      flushListItem();
    }

    if (isAttribution(line) && blocks.at(-1)?.kind === "quote") {
      const quote = blocks.at(-1);
      if (quote) quote.attribution = cleanLineText(line.text);
      continue;
    }

    const previous = paragraph.at(-1);
    if (
      previous &&
      Math.abs(previous.bbox[0] - line.bbox[0]) <= 3 &&
      line.bbox[1] - previous.bbox[1] <= 20
    ) {
      paragraph.push(line);
      continue;
    }

    flushParagraph();
    paragraph.push(line);
  }

  flushParagraph();
  flushListItem();

  return blocks;
}

/** Lines that were not carried into a block, e.g. because of a parser bug. */
export function findUncoveredLines(snapshot: ManualSnapshot): Array<{
  page: number;
  text: string;
}> {
  const uncovered: Array<{ page: number; text: string }> = [];

  for (const page of snapshot.pages) {
    const blockText = normalizeForMatch(
      page.blocks.map((block) => block.text).join(" ")
    );
    for (const line of page.lines) {
      if (isFooterLine(line)) continue;
      const lineText = normalizeForMatch(line.text.replace(/^[●○•◦▪]\s*/, ""));
      if (lineText.length === 0) continue;
      if (!blockText.includes(lineText)) {
        uncovered.push({ page: page.index, text: line.text });
      }
    }
  }

  return uncovered;
}

export function buildSnapshotFromXml(
  xml: string,
  pdfSha256: string,
  source = "Manual_Equipe.pdf"
): ManualSnapshot {
  const rawPages = parseRawSpans(xml);
  const pages: SnapshotPage[] = rawPages.map((spans, zeroBasedIndex) => {
    const fallbackIndex = zeroBasedIndex + 1;
    const lines = buildLines(spans);
    const printedLine = [...lines]
      .reverse()
      .find(
        (line) =>
          line.font.includes("MinionPro") &&
          line.size >= 10 &&
          line.bbox[1] > 590 &&
          /^\d{1,3}$/.test(line.text.trim())
      );
    const printedPage = printedLine
      ? Number.parseInt(printedLine.text.trim(), 10)
      : fallbackIndex;

    return {
      index: fallbackIndex,
      printedPage,
      lines,
      blocks: buildBlocksFromLines(lines),
    };
  });

  return {
    source,
    pdfSha256,
    xmlSha256: createHash("sha256").update(xml).digest("hex"),
    generatedAt: new Date().toISOString(),
    generator: "ghostscript txtwrite -dTextFormat=1",
    pageCount: pages.length,
    pages,
  };
}

function extractXmlFromPdf(pdfPath: string): string {
  return execFileSync(
    "gs",
    [
      "-q",
      "-dNOPAUSE",
      "-dBATCH",
      "-sDEVICE=txtwrite",
      "-dTextFormat=1",
      "-sOutputFile=-",
      pdfPath,
    ],
    { encoding: "utf8", maxBuffer: 64 * 1024 * 1024 }
  );
}

export function buildSnapshotFromPdf(pdfPath: string): ManualSnapshot {
  const pdf = readFileSync(pdfPath);
  const pdfSha256 = createHash("sha256").update(pdf).digest("hex");
  const xml = extractXmlFromPdf(pdfPath);
  return buildSnapshotFromXml(xml, pdfSha256, pdfPath);
}
