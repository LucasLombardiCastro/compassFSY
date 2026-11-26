import type { HandbookRole } from "../types.ts";

/** A single text span extracted from the PDF's Ghostscript XML. */
interface SnapshotSpan {
  text: string;
  font: string;
  size: number;
  bbox: [number, number, number, number];
}

/** A visual line built from one or more spans sharing a baseline. */
export interface SnapshotLine {
  text: string;
  font: string;
  size: number;
  bbox: [number, number, number, number];
  spans: SnapshotSpan[];
}

type SnapshotBlockKind =
  "heading" | "paragraph" | "list-item" | "quote" | "note";

/** A block-level unit derived from the PDF's lines. */
export interface SnapshotBlock {
  kind: SnapshotBlockKind;
  text: string;
  font: string;
  size: number;
  bbox: [number, number, number, number];
  /** Heading level, inferred from font size. */
  level?: number;
  /** List nesting depth (0 = top level). */
  depth?: number;
  /** Quote attribution, when present. */
  attribution?: string;
}

export interface SnapshotPage {
  /** 1-based PDF page index. */
  index: number;
  /** Printed page number shown in the footer. */
  printedPage: number;
  lines: SnapshotLine[];
  blocks: SnapshotBlock[];
}

export interface ManualSnapshot {
  source: string;
  pdfSha256: string;
  xmlSha256: string;
  generatedAt: string;
  generator: string;
  pageCount: number;
  pages: SnapshotPage[];
}

export type CanonicalTarget = "overview" | HandbookRole;

export type CanonicalBlock =
  | { kind: "subheading"; text: string }
  | { kind: "paragraph"; text: string }
  | { kind: "list"; items: CanonicalListItem[] }
  | { kind: "quote"; text: string; attribution?: string }
  | { kind: "note"; text: string };

export interface CanonicalListItem {
  text: string;
  depth: number;
}

export type CanonicalEntry = Partial<Record<CanonicalTarget, CanonicalBlock[]>>;

/** A point in the local snapshot, identified by page and a text prefix. */
export interface SourceAnchor {
  page: number;
  /** Normalized prefix of the first block included in the slice. */
  text: string;
}

export interface SourceSlice {
  /** Inclusive start. */
  start: SourceAnchor;
  /** Exclusive end. When omitted, the slice runs to `endPage`. */
  end?: SourceAnchor;
  /** Last printed page included when `end` is omitted. Defaults to `start.page`. */
  endPage?: number;
  /**
   * Force every block in this slice into a single target. When omitted, role
   * headings inside the slice determine the target.
   */
  target?: CanonicalTarget;
  /** Target used for blocks that appear before any role heading. */
  defaultTarget?: CanonicalTarget;
  /** Keep PDF headings as `subheading` blocks. Defaults to true. */
  includeHeadings?: boolean;
  /** Keep the slice's first heading as a subheading. Defaults to false. */
  includeStartHeading?: boolean;
}

export interface SourceSkip {
  start: SourceAnchor;
  end: SourceAnchor;
  /** Required explanation for text that is intentionally not displayed. */
  reason: string;
}

export interface EntrySource {
  entryId: string;
  slices: SourceSlice[];
  skips?: SourceSkip[];
  /** Printed pages to expose in the dialog. Derived when omitted. */
  pages?: number[];
}

export type HandbookSourceMap = Record<string, EntrySource>;

export interface ManifestBlock {
  kind: CanonicalBlock["kind"];
  /** SHA-256 of the normalized block text. */
  hash: string;
  /** SHA-256 of the normalized attribution, when present. */
  attributionHash?: string;
  /** One hash per list item, in order. */
  itemHashes?: string[];
  /** One depth per list item, in order. */
  itemDepths?: number[];
}

export interface ManifestTarget {
  blocks: ManifestBlock[];
  /** SHA-256 of the concatenated normalized block texts. */
  textHash: string;
}

export interface ManifestEntry {
  pages: number[];
  targets: Partial<Record<CanonicalTarget, ManifestTarget>>;
}

export interface FidelityManifest {
  version: number;
  pdfSha256: string;
  snapshotSha256: string;
  sourceMapSha256: string;
  generatedAt: string;
  entries: Record<string, ManifestEntry>;
  /** Expected resolved entry ID for each agenda event, keyed by date/start/title. */
  agenda: Record<string, string | null>;
  /** Events that intentionally have no activity-specific handbook section. */
  noInstructions: string[];
}

export interface FidelityFailure {
  entryId: string;
  target: CanonicalTarget | "entry" | "agenda" | "manifest";
  blockIndex?: number;
  message: string;
  actual?: string;
  expected?: string;
  page?: number;
}

export interface FidelityReport {
  failures: FidelityFailure[];
  checkedEntries: number;
  checkedTargets: number;
  checkedAgendaEvents: number;
}
