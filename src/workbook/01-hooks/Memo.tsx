// Part 1, Topic 3: useMemo, useCallback and memo
// Open the browser console (Cmd+Option+J) for this one: the lessons are in the logs.

import {
  createContext,
  memo,
  useCallback,
  useContext,
  useMemo,
  useState,
} from "react";
import type { ReactNode } from "react";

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
  // Can add dependency list not only one like-[theme, toggle]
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
// 4. The trap: a missing dependency
// =====================================================================
// A callback remembers the values it used when it was made. If a value is
// missing from the list, the callback keeps using the OLD one ("stale").
// Stale means old and out of date - count is 3 now but the function still thinks count is 0
function StaleTrap() {
  const [count, setCount] = useState(0);
  const [message, setMessage] = useState("Press Report");

  const report = useCallback(() => setMessage(`count is ${count}`), [count]);

  return (
    <div>
      <button onClick={() => setCount((c) => c + 1)}>
        +1 (count: {count})
      </button>{" "}
      <button onClick={report}>Report</button> <p>{message}</p>
    </div>
  );
}
// =====================================================================
// 5. Tie-back to Topic 2: keep a context value steady
// =====================================================================
// The context value is an object. A new object on every render makes every
// reader re-render, even readers wrapped in memo. useMemo and useCallback keep
// the value the same until the theme really changes.

// Step 1: the shapes and two channels
type Theme = "light" | "dark";

interface ThemeValue {
  theme: Theme;
  toggle: () => void;
}

const PlainThemeContext = createContext<ThemeValue | null>(null);
const StableThemeContext = createContext<ThemeValue | null>(null);

// Step 2: the helper and two listener hooks
// One small helper so the two hooks below do not repeat the null check
function required<T>(value: T | null, hookName: string): T {
  if (value === null)
    throw new Error(`${hookName} must be used inside its provider`);
  return value;
}

const usePlainTheme = () =>
  required(useContext(PlainThemeContext), "usePlainTheme");

const useStableTheme = () =>
  required(useContext(StableThemeContext), "useStableTheme");

// Step 3: the plain owner
function PlainThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState<Theme>("light");
  // New object and new function on every render
  const value: ThemeValue = {
    theme,
    toggle: () => setTheme((t) => (t === "light" ? "dark" : "light")), // A function written inline is a new function each render
  };
  return <PlainThemeContext value={value}>{children}</PlainThemeContext>;
}

// Step 4: the stable owner
function StableThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState<Theme>("light");

  // A function written inline is a new function each render, so memo sees a changed prop.
  // Wrap it in useCallback to keep it the same.
  const toggle = useCallback(
    () => setTheme((t) => (t === "light" ? "dark" : "light")),
    [],
  );
  // Changes only when `theme` changes (toggle never changes)
  const value = useMemo<ThemeValue>(() => ({ theme, toggle }), [theme, toggle]);
  return <StableThemeContext value={value}>{children}</StableThemeContext>;
}

// Step 5: the listeners
// Both readers are wrapped in memo and have no props
const PlainReader = memo(function PlainReader() {
  const { theme, toggle } = usePlainTheme();
  console.log("render PlainReader");
  return (
    <p>
      Plain value: {theme} <button onClick={toggle}>Toggle plain</button>
    </p>
  );
});

const StableReader = memo(function StableReader() {
  const { theme, toggle } = useStableTheme();
  console.log("render StableReader");
  return (
    <p>
      Stable value: {theme} <button onClick={toggle}>Toggle stable</button>
    </p>
  );
});

// Step 6: the shop (ContextDemo)
function ContextDemo() {
  const [clicks, setClicks] = useState(0); // re-renders both providers
  return (
    <div>
      <button onClick={() => setClicks((c) => c + 1)}>
        Unrelated clicks: {clicks}
      </button>
      <PlainThemeProvider>
        <PlainReader />
      </PlainThemeProvider>
      <StableThemeProvider>
        <StableReader />
      </StableThemeProvider>
    </div>
  );
}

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
      <h4>The stale dependency trap</h4>
      <StaleTrap />
      <h4>A steady context value</h4>
      <ContextDemo />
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

// ============================================================
// STORY: the "same box" idea (plain vs stable context value)
// ------------------------------------------------------------
// React checks if something changed by asking one question:
// "Is this the exact same object as before?"
// It does NOT look inside. It only compares the box itself.
//
// Plain way : every render packs a NEW box with the SAME pizza.
//             React sees a new box and wakes up every listener.
// Stable way: useMemo / useCallback keep the SAME box.
//             React sees the same box and listeners keep sleeping.
// ============================================================

// ============================================================
// STORY MAP (pizza shop intercom)
// ------------------------------------------------------------
// value ({ theme, toggle })      -> the announcement (the box)
// theme, toggle                  -> the pizza inside the box
// PlainThemeProvider             -> owner who writes fresh paper every time
// StableThemeProvider            -> owner who keeps the same paper in the drawer
// useMemo(..., [theme, toggle])  -> "reuse the box unless the lights mode changed"
// useCallback(..., [])           -> "keep the same switch handle for good"
// PlainReader / StableReader     -> listeners hearing the intercom
// memo on a reader               -> a do-not-disturb sign for the manager's
//                                   orders only; the intercom ignores it
// clicks                         -> an unrelated bell: both owners look again,
//                                   but the lights did not change
// required(...)                  -> one shared "is there an owner?" check
// ============================================================

// ============================================================
// ORDER OF EVENTS: click "Unrelated clicks"
// ------------------------------------------------------------
// 1. ContextDemo re-renders, so both providers re-render too
// 2. Plain owner: builds a NEW value object (new box, same pizza)
// 3. React compares with last time: different box, so PlainReader is woken
// 4. memo does not stop it (the update comes from context, not props)
//    -> "render PlainReader" is logged
// 5. Stable owner: useMemo sees [theme, toggle] unchanged, same box reused
// 6. React compares: same box, so StableReader is NOT woken
//    -> nothing is logged
// ============================================================

// ============================================================
// ORDER OF EVENTS: click "Toggle stable"
// ------------------------------------------------------------
// 1. setTheme flips the mode, so StableThemeProvider re-renders
// 2. theme changed, so useMemo builds a NEW value (this is correct)
// 3. React wakes StableReader -> "render StableReader" is logged once
// 4. Screen shows "Stable value: dark"
// ============================================================

// ============================================================
// WHAT YOU SHOULD SEE IN THE CONSOLE
// ------------------------------------------------------------
// Click "Unrelated clicks" many times:
//   "render PlainReader"   keeps printing   (new box each time)
//   "render StableReader"  stays silent     (same box)
// Note: in development, Strict Mode may print each log twice.
// ============================================================
