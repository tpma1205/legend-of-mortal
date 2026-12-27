import { describe, expect, it } from "vitest";
import { countEntries } from "./counts";
import { buildWikiIndex } from "./wikiIndex";
import type { Block, WikiKind, WikiPage } from "./wiki";

const page = (id: string, kind: WikiKind, blocks: Block[] = []): WikiPage => ({ id, kind, title: id, tags: [], blocks });
const table = (...rows: string[][]): Block => ({ type: "table", rows: rows.map((r) => r.map((text) => [[{ text }]])) });

describe("countEntries", () => {
  it("counts entries, not the list and guide pages around them", () => {
    const pages = [
      page("event/simple/1-04-1-甲", "event"),
      page("event/detailed_description/3-12-1-乙", "event"),
      page("event/story-simple-table", "event"),
      page("event/guide-list", "event"),
      page("event/guide/1-04", "event"),
      page("people/characters/index", "character"),
      page("people/characters/girl0", "character"),
      page("system/books/index", "book"),
      page("system/books/book_1", "book"),
      page("system/books/book_2", "book"),
    ];
    const source = { site: "", url: "", license: "", commit: "", version: "", date: "" };
    expect(countEntries(buildWikiIndex([{ source, pages, skipped: [] }]))).toEqual({ events: 2, characters: 1, books: 2, endings: 0, badends: 0 });
  });

  it("counts every ending number in the wiki's own list, written up or not", () => {
    const pages = [
      page("event/ends/index", "ending", [table(["編號", "名稱"], ["汗青書 No.1", "甲"], ["汗青書 No.2", "乙"])]),
      page("event/ends/end-1", "ending"),
      page("event/badends/index", "badend", [table(["結局", "名稱"], ["生死簿 No.1", "丙"])]),
    ];
    const source = { site: "", url: "", license: "", commit: "", version: "", date: "" };
    expect(countEntries(buildWikiIndex([{ source, pages, skipped: [] }]))).toMatchObject({ endings: 2, badends: 1 });
  });
});
