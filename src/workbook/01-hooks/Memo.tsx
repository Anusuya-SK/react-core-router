// Part 1, Topic 3: useMemo, useCallback and memo
// Open the browser console (Cmd+Option+J) for this one: the lessons are in the logs.

import { memo, useCallback, useMemo, useState } from "react";

// =====================================================================
// 1. Plain React first (no TypeScript)
// =====================================================================
// When state changes, React re-runs that component AND all the components
// inside it. Usually that is fast and fine. Three tools help when it is not:
//
//   useMemo(() => compute(), [deps])
//     remembers a calculated VALUE until something in [deps] changes.
//
//   useCallback(fn, [deps])
//     remembers a FUNCTION (the same function object) until [deps] change.
//
//   memo(Component)
//     makes a component skip re-rendering when its props are the same as last time.
//
// Why useCallback exists: a function written inside a component is a NEW
// function on every render. For memo, "new function" means "props changed", so
// memo does nothing. useCallback keeps the function the same, so memo can work.
//
// Rules of thumb:
//   - Do NOT wrap everything. These tools cost a little, and make code harder to read.
//   - useCallback only matters when the function goes to a memo component or into
//     another hook's [deps]. Alone it does nothing useful.
//   - useMemo is a hint, not a promise: React may throw the saved value away.
//   - A tool called React Compiler can add this for you automatically. It is not
//     turned on in this project, and these hooks are still asked about a lot.

// =====================================================================
// 2. useMemo: do the work only when its inputs change
// =====================================================================
interface Item {
  id: number;
  name: string;
}

//_ is the unused first argument and i starts at 0
const ITEMS: Item[] = Array.from({ length: 2000 }, (_, i) => ({
  id: i + 1,
  name: `Item ${i + 1}`,
}));

function SearchList() {
  const [query, setQuery] = useState("");
  const [clicks, setClicks] = useState(0); // has nothing to do with the list

  // Pretend filtering is expensive. It runs when `query` changes, and NOT when
  // `clicks` changes. The type of `matches` is worked out: Item[].
  const matches = useMemo(() => {
    console.log("filtering...");
    return ITEMS.filter((item) =>
      item.name.toLowerCase().includes(query.toLowerCase()),
    );
  }, [query]);

  return (
    <div>
      <input
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Search items"
      />{" "}
      <button onClick={() => setClicks((c) => c + 1)}>
        Unrelated clicks: {clicks}
      </button>{" "}
      <p>Matches: {matches.length}</p>{" "}
      <ul>
        {matches.slice(0, 5).map((item) => (
          <li key={item.id}>{item.name}</li>
        ))}
      </ul>
    </div>
  );
}

// =====================================================================
// 3. memo + useCallback: a child that skips re-rendering
// =====================================================================
interface RowProps {
  label: string;
  onSelect: (id: number) => void;
}

// memo(...) wraps the component. Same props as last time: no re-render.
const Row = memo(function Row({ label, onSelect }: RowProps) {
  console.log(`render Row (${label})`);
  return (
    <button onClick={() => onSelect(1)}>Select from the {label} row</button>
  );
});

function Callbacks() {
  const [clicks, setClicks] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);

  // A new function every render: memo sees "new prop" and re-renders Row
  const handlePlain = (id: number) => setSelected(id);
  // The same function every render. The type is still (id: number) => void.
  // [] is correct because setSelected never changes.
  const handleStable = useCallback((id: number) => setSelected(id), []);

  return (
    <div>
      <button onClick={() => setClicks((c) => c + 1)}>
        Unrelated Clicks: {clicks}
      </button>
      <p>
        <Row label="plain" onSelect={handlePlain} />{" "}
        <Row label="stable" onSelect={handleStable} />
      </p>
      <p>Selected: {selected ?? "nothing"}</p>
    </div>
  );
}

// ============================================================
// ORDER OF EVENTS
// ------------------------------------------------------------
// ***Clicking "Unrelated clicks"***
// setClicks runs, so Callbacks re-renders
// A new handlePlain function is created
// handleStable is the same function as before (the photocopy)
// React asks Row plain: "are your notes the same?" label matches, but onSelect is a different function, so he re-renders and logs
// React asks Row stable: label matches and onSelect is the same function, so it is skipped with no log

// ***Clicking a row's button***
// onSelect(1) runs, so setSelected(1) runs
// Callbacks re-renders, and Selected: 1 appears
// Row plain re-renders again (new function), while Row stable stays quiet

// Experiment A: remove memo from Row. Now both rows log on every click, because useCallback alone does nothing without memo.
// Experiment B: keep memo but pass handlePlain to both rows. Now both log on every click, because memo alone can't help when the note changes each time.

// =====================================================================
// 6. The page
// =====================================================================
function Memo() {
  return (
    <div>
      <h4>useMemo: search a list</h4>
      <SearchList />
      <h4>memo and useCallback: a child that skips re-renders</h4>
      <Callbacks />
      {/* <h4>The stale dependency trap</h4>
      <StaleTrap />
      <h4>A steady context value</h4>
      <ContextDemo /> */}
    </div>
  );
}

export default Memo;

// =====================================================================
// 7. Expected output
// =====================================================================
// With the console open:
// useMemo: "Matches: 2000". Type "12": the console shows "filtering..." and
//   the matches shrink. Press "Unrelated clicks": the console shows NOTHING.
//   (Each change logs twice in development: that is StrictMode.)
// memo and useCallback: press "Unrelated clicks". The console shows
//   "render Row (plain)" but NOT "render Row (stable)".
// Stale trap: +1 three times, then Report: "count is 3".
// Steady context value: press "Unrelated clicks": "render PlainReader" appears,
//   "render StableReader" does not. "Toggle stable" re-renders only the stable one.
