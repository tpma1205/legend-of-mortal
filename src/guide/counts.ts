import { endingEntries } from "./endingList";
import { parseEventId } from "./timeline";
import type { WikiKind } from "./wiki";
import type { WikiIndex } from "./wikiIndex";

/** How many entries the site holds. List pages and the wiki's route guides are not entries. */
export function countEntries(index: WikiIndex) {
  const entries = (kind: WikiKind) => index.ofKind(kind).filter((p) => !p.id.endsWith("/index")).length;
  return {
    events: index.ofKind("event").filter((p) => parseEventId(p.id)).length,
    characters: entries("character"),
    books: entries("book"),
    endings: endingEntries(index.byId.get("event/ends/index"), index.ofKind("ending"), "end-", "汗青書").length,
    badends: endingEntries(index.byId.get("event/badends/index"), index.ofKind("badend"), "badend-", "生死簿").length,
  };
}
