// ============================================================
// App: one page, one tab for each chapter.
// Click a tab to switch chapters. The last tab you used is remembered,
// so the page reopens where you left off.
// ============================================================

import { useState } from "react";
import type { CSSProperties } from "react";
import { CHAPTERS } from "./workbook/chapters.ts";
import type { ChapterId } from "./workbook/chapters.ts";

const STORAGE_KEY = "core-router-chapter";

const isChapterId = (x: unknown): x is ChapterId =>
  CHAPTERS.some((chapter) => chapter.id === x);

const readSavedChapter = (): ChapterId => {
  try {
    const saved: unknown = localStorage.getItem(STORAGE_KEY);
    if (isChapterId(saved)) return saved;
  } catch {
    // storage can be blocked (private window): fall through to the default
  }
  return CHAPTERS[CHAPTERS.length - 1].id;
};

// CSSProperties is the type of a style object: a typo like fontWeigth is an error.
const tabStyle = (active: boolean): CSSProperties => ({
  padding: "8px 14px",
  marginRight: 6,
  cursor: "pointer",
  fontWeight: active ? "bold" : "normal",
  borderBottom: active ? "3px solid currentColor" : "3px solid transparent",
});

const App = () => {
  // useState<ChapterId> (not string), so only a real chapter id can be stored.
  // Passing the function itself (no parentheses) makes React call it once, on the first render.
  const [current, setCurrent] = useState<ChapterId>(readSavedChapter);

  const select = (id: ChapterId): void => {
    setCurrent(id);
    try {
      localStorage.setItem(STORAGE_KEY, id);
    } catch {
      // ignore: the tab still switches, it just will not be remembered
    }
  };

  const chapter = CHAPTERS.find((c) => c.id === current) ?? CHAPTERS[0];
  const Current = chapter.component;

  return (
    <div>
      <nav aria-label="Chapters" style={{ padding: "12px 12px 0" }}>
        {CHAPTERS.map((c) => (
          <button
            type="button"
            key={c.id}
            onClick={() => select(c.id)}
            style={tabStyle(c.id === current)}
            aria-current={c.id === current ? "page" : undefined}
          >
            {c.title}
          </button>
        ))}
      </nav>
      <main>
        <Current />
      </main>
    </div>
  );
};

export default App;
