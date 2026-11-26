import { GENERATED_HANDBOOK_CONTENT } from "./generated-content";

export { HANDBOOK_EVENT_RULES } from "./event-rules";
import type { HandbookEntry } from "./types";

const ENTRIES = GENERATED_HANDBOOK_CONTENT as unknown as HandbookEntry[];

const CONTENT_BY_ID = new Map(ENTRIES.map((entry) => [entry.id, entry]));

export const HANDBOOK_CONTENT = ENTRIES;

export function getHandbookContent(id: string): HandbookEntry | undefined {
  return CONTENT_BY_ID.get(id);
}
