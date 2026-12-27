import { useEffect, useState, type ReactNode } from "react";
import { MBackTop, MConfigProvider, MEmpty, MLoading, MReadingStroke, MRicePaper, MSealColophon, MStamp } from "@shuimo-design/react";
import { loadWiki } from "./guide/wikiData";
import type { WikiIndex } from "./guide/wikiIndex";
import { countEntries } from "./guide/counts";
import { entryForPageId } from "./guide/endingList";
import { Header } from "./ui/Header";
import { TimelineSidebar } from "./ui/TimelineSidebar";
import { SectionSidebar } from "./ui/SectionSidebar";
import { pagesOfSection } from "./ui/sidebarGroups";
import { SearchView } from "./ui/SearchView";
import { PlaceholderView } from "./ui/PlaceholderView";
import { WikiPageView } from "./ui/WikiPageView";
import { SECTIONS, sectionOfKind } from "./ui/sections";
import { sectionHref, useRoute, useStoredBool, type Route } from "./ui/route";

function activeNav(route: Route, index: WikiIndex | null): string {
  if (route.page === "section") return route.section;
  if (route.page === "wiki") {
    const kind = index?.byId.get(route.id)?.kind;
    if (!kind && /^event\/(ends\/end|badends\/badend)-\d+$/.test(route.id)) return "endings";
    return (kind && sectionOfKind(kind)?.id) || "guide";
  }
  if (route.page === "search") return "";
  return "guide";
}

const SECTION_BLURB: Record<string, string> = {
  characters: "人物介紹，依門派分類",
  books: "秘笈需求、各等級效果與技能表",
  items: "道具效果與取得方式、裝備與丹藥",
  endings: "汗青書（結局）、生死簿（驟死結局）、風雲史（成就）",
  pursuit: "可攻略女角的結緣攻略",
  mechanism: "行動點、能力值、心相、變心夢、對戰與隱藏參數",
  lore: "開幕前史年表、五則背景故事",
};

function Home({ index }: { index: WikiIndex }) {
  const counts = countEntries(index);
  return (
    <div className="home">
      <MStamp text="活俠" size={64} seed={21} />
      <h1>活俠傳 事件與結局攻略</h1>
      <p>整理主支線事件、結局達成條件、人物、秘笈與道具資料。事件依時間列於左側，其他資料請由上方選單或搜尋查詢。</p>
      <p className="meta">
        收錄 {counts.events} 個事件、{counts.characters} 位人物、{counts.books} 本秘笈、{counts.endings} 個汗青書、{counts.badends} 個生死簿。
      </p>
      <ul className="entries">
        {SECTIONS.map((s) => (
          <li key={s.id}>
            <a href={sectionHref(s.id)}>{s.label}</a>
            <span>{SECTION_BLURB[s.id]}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function App() {
  const route = useRoute();
  const [index, setIndex] = useState<WikiIndex | null>(null);
  const [loadError, setLoadError] = useState("");
  const [sideOpen, setSideOpen] = useStoredBool("sideOpen", true);

  useEffect(() => {
    loadWiki().then(setIndex, (e) => setLoadError(String(e)));
  }, []);
  useEffect(() => {
    document.getElementById("main")?.scrollTo(0, 0);
  }, [route]);

  const page = route.page === "wiki" ? index?.byId.get(route.id) : undefined;
  // 汗青書 / 生死簿 numbers the wiki lists but has not written up still get their own page
  const placeholder = (() => {
    if (!index || route.page !== "wiki" || page) return undefined;
    for (const [kind, dir, prefix, noun] of [["ending", "event/ends", "end-", "汗青書"], ["badend", "event/badends", "badend-", "生死簿"]] as const) {
      const entry = entryForPageId(route.id, index.byId.get(`${dir}/index`), index.ofKind(kind), prefix, noun);
      if (entry) return { entry, noun, overviewId: `${dir}/index`, sectionId: "endings" };
    }
    return undefined;
  })();
  const section =
    route.page === "section"
      ? SECTIONS.find((s) => s.id === route.section)
      : page
        ? sectionOfKind(page.kind)
        : placeholder
          ? SECTIONS.find((s) => s.id === placeholder.sectionId)
          : undefined;
  const sectionPages = index && route.page === "section" && section ? pagesOfSection(index, section) : [];
  // a section made of one to three pages opens its first page straight away
  const autoOpen = sectionPages.length > 0 && sectionPages.length <= 3 ? sectionPages[0] : undefined;
  const q = route.page === "search" ? route.q : "";

  const side: ReactNode = index
    ? section
      ? <SectionSidebar index={index} section={section} activeId={page?.id ?? (placeholder ? placeholder.entry.pageId : autoOpen?.id) ?? ""} />
      : route.page !== "search" && <TimelineSidebar index={index} activeId={page?.id ?? ""} />
    : null;
  const nav = activeNav(route, index);

  return (
    <MConfigProvider>
      <MReadingStroke target="#main" thickness={3} />
      <MRicePaper layout="full-screen" landscape={route.page === "home"} seed={7} className="paper">
        <div className={side ? (sideOpen ? "shell" : "shell side-closed") : "shell no-side"}>
          <Header nav={nav} q={q} side={side ? (sideOpen ? "open" : "closed") : "none"} onSide={() => setSideOpen(!sideOpen)} />
          {side && sideOpen && <aside className="side">{side}</aside>}
          <main id="main">
            {loadError && <MEmpty description={`資料載入失敗：${loadError}`} />}
            {!index && !loadError && <MLoading />}
            {index && route.page === "wiki" && (page ? <WikiPageView page={page} index={index} /> : placeholder ? <PlaceholderView {...placeholder} /> : <MEmpty description="找不到這一頁。" />)}
            {index && route.page === "section" && section && (autoOpen ? <WikiPageView page={autoOpen} index={index} /> : (
              <div className="home">
                <h1>{section.label}</h1>
                <p>共 {sectionPages.length} 項，請從左側列表選擇。</p>
              </div>
            ))}
            {index && route.page === "search" && <SearchView index={index} q={route.q} />}
            {index && route.page === "home" && <Home index={index} />}
          </main>
          <footer className="foot">
            <MSealColophon text="資料整理自" author="活俠傳 wiki" date={index?.source?.date} seal="活俠" align="right" sealSize={36} seed={5} />
            <p>
              <a href="https://smilin.net/LoM-wiki/" target="_blank" rel="noreferrer">
                smilin.net/LoM-wiki
              </a>
              （{index?.source?.version ?? "v1.0.3130"}），依 CC BY-NC-SA 4.0 授權。本站為非官方、非商業網站。人物立繪 © Paras Games，圖片連結自活俠傳 wiki。
            </p>
          </footer>
        </div>
      </MRicePaper>
      <MBackTop target="#main" />
    </MConfigProvider>
  );
}
