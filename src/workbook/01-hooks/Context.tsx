// Part 1, Topic 2: useContext with types

import { createContext, useContext, useState, useReducer } from "react";
import type { Dispatch, ReactNode } from "react";

// =====================================================================
// 1. Plain React first (no TypeScript)
// =====================================================================
// Problem: a value (the theme, the logged-in user) is needed deep in the tree.
// Passing it through every component in between is called "prop drilling".
//
// Context lets a component far below read a value directly:
//
//   const ThemeContext = createContext("light");       // 1. create it
//
//   <ThemeContext value="dark">                        // 2. provide a value
//     <Page />                                         //    to everything inside
//   </ThemeContext>
//
//   const theme = useContext(ThemeContext);            // 3. read it anywhere below
//
// (Older code writes <ThemeContext.Provider value="dark">. It still works.)
//
// In plain JS you can pass any value and nothing checks what the readers expect.
// With TypeScript, the context says exactly what it holds.

// =====================================================================
// 2. The typing problem: createContext needs a starting value
// =====================================================================
// createContext<T>(defaultValue) needs a value to use when there is NO provider.
// For a real app there is no sensible default (where would toggleTheme come from?).
// Two bad fixes:
//   createContext({} as ThemeContextValue)   a lie: the functions do not exist
//   createContext(someFakeDefault)           hides the mistake of a missing provider
// The good fix:
//   1. Make the type "the value OR null" and start with null.
//   2. Read it through a small custom hook that throws a clear error on null.
//      The hook's return type has no null, so every reader gets the clean type.

// =====================================================================
// 3. Theme: a context holding a value and a function
// =====================================================================
// Step 1: the shapes
type Theme = "light" | "dark";

interface ThemeContextValue {
  theme: Theme;
  toggleTheme: () => void;
}

// Step 2: install the channel
const ThemeContext = createContext<ThemeContextValue | null>(null);

// Step 3: the listener hook (useTheme)
// The only way the rest of the app reads the theme
function useTheme() {
  const value = useContext(ThemeContext);
  if (value === null)
    throw new Error("useTheme must be used inside <ThemeProvider>");
  return value; // here TypeScript knows value is not null
}

// Step 4: the owner (ThemeProvider)
// The provider owns the state and shares it
function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState<Theme>("light");

  function toggleTheme() {
    setTheme((t) => (t === "light" ? "dark" : "light"));
  }
  // Note: this object is new on every render, so every reader re-renders whenever
  // the provider does. That is fine here. Topic 3 (useMemo, useCallback) shows how to keep it steady.
  return <ThemeContext value={{ theme, toggleTheme }}>{children}</ThemeContext>;
}

// Step 5: the workers (readers)
// Readers: none of them receive the theme as a prop
function ThemedBox({ children }: { children: ReactNode }) {
  const { theme } = useTheme();
  const dark = theme === "dark";
  return (
    <div
      style={{
        padding: 12,
        borderRadius: 8,
        border: "1px solid #8884",
        background: dark ? "#222" : "#fff",
        color: dark ? "#fff" : "#222",
      }}
    >
      {children}
    </div>
  );
}

function ThemeLabel() {
  const { theme } = useTheme();
  return <p>Current Theme: {theme}</p>;
}

function ThemeButton() {
  const { toggleTheme } = useTheme();
  return <button onClick={toggleTheme}>Toggle Theme</button>;
}

// Step 6: the hallway (Middle)
// Look: Middle has no props at all. It does not know about the theme.
function Middle() {
  return (
    <ThemedBox>
      <ThemeLabel /> {/* these two together */}
      <ThemeButton /> {/* are children */}
    </ThemedBox>
  );
}

// Order of events (clicking the button)
// ThemeProvider renders with theme = "light" and broadcasts { theme, toggleTheme }
// ThemedBox, ThemeLabel and ThemeButton each call useTheme() and hear the broadcast
// You click, and toggleTheme() runs
// setTheme flips "light" to "dark"
// The Provider re-renders and broadcasts a new value
// Every listener re-renders: the box turns dark, and the label says dark

// Story map
// Code	--- Pizza story
// ThemeContext	---- The intercom channel
// ThemeProvider ---- The owner at the light switch
// useState<Theme> ---- The real switch position
// toggleTheme ---- The switch handed to workers
// useTheme() ---- A worker tuning in (and a burnt note if no owner)
// Middle ----	A hallway that doesn't care about lights

// =====================================================================
// 4. Two contexts for one reducer: state and dispatch
// =====================================================================
// A common pattern, and the one the project will use for favourites.
// Putting state and dispatch in SEPARATE contexts means a component that only
// sends actions (ClearFavs) does not depend on the state at all.
// Try it: put a console.log inside ClearFavs and inside FavCount. Adding a
// favourite logs only FavCount. (Two logs per change are StrictMode again.)

// Step 1: the safety net (assertNever)
function assertNever(value: never): never {
  throw new Error(`Unhandled case: ${JSON.stringify(value)}`);
}

// Step 2: the slips
type FavAction = { type: "toggle"; name: string } | { type: "clear" };

// Step 3: the clerk (favReducer)
// State: a list of favourite names
function favReducer(state: string[], action: FavAction): string[] {
  switch (action.type) {
    case "toggle":
      // If name exsists mean remove from fav
      if (state.includes(action.name)) {
        return state.filter((n) => n !== action.name);
      } // else add to fav
      return [...state, action.name];
    case "clear":
      return [];
    default:
      return assertNever(action);
  }
}

// Step 4: two channels
const FavStateContext = createContext<string[] | null>(null);
const FavDispatchContext = createContext<Dispatch<FavAction> | null>(null);

// Step 5: two listener hooks
function useFavState() {
  const value = useContext(FavStateContext);
  if (value === null)
    throw new Error("useFavState must be used inside <FavProvider>");
  return value;
}

function useFavDispatch() {
  const value = useContext(FavDispatchContext);
  if (value === null)
    throw new Error("useFavDispatch must be used inside <FavProvider>");
  return value;
}

// Step 6: the owner (FavProvider)
function FavProvider({ children }: { children: ReactNode }) {
  const [favs, dispatch] = useReducer(favReducer, []);

  return (
    // Each Provider broadcasts one channel to everything inside it
    // Nesting is only how JSX wraps one thing around another. It doesn't mean "dispatch belongs to state."
    // We could swap the order and it would work the same
    <FavStateContext value={favs}>
      <FavDispatchContext value={dispatch}>{children}</FavDispatchContext>
    </FavStateContext>
  );
}

// Step 7: the workers
const SHOWS = ["The Office", "Severance", "Dark"];

// Reads the state (to know if it is a favourite) and sends actions
function ShowRow({ name }: { name: string }) {
  const favs = useFavState();
  const dispatch = useFavDispatch();
  const isFav = favs.includes(name);

  return (
    <li>
      {name}{" "}
      <button
        onClick={() => dispatch({ type: "toggle", name })}
        aria-pressed={isFav}
      >
        {isFav ? "Remove from favourites" : "Add to favourites"}
      </button>
    </li>
  );
}

function ShowList() {
  return (
    <ul>
      {SHOWS.map((name) => (
        <ShowRow key={name} name={name} />
      ))}
    </ul>
  );
}

// Only reads the state
function FavCount() {
  const favs = useFavState();
  return (
    <p>
      Favourites: {favs.length}
      {favs.length > 0 && `(${favs.join(", ")})`}
    </p>
  );
}

// Only sends an action: it does not read the state at all
function ClearFavs() {
  const dispatch = useFavDispatch();
  return (
    <button onClick={() => dispatch({ type: "clear" })}>
      Clear favourites
    </button>
  );
}

function FavDemo() {
  return (
    <div>
      <ShowList />
      <FavCount />
      <ClearFavs />
    </div>
  );
}

// ============================================================
// STORY MAP (the regulars' wall in the pizza shop)
// ------------------------------------------------------------
// string[]                 -> the regulars' wall (list of favourite names)
// FavAction                -> the allowed slips: "toggle" or "clear"
// favReducer               -> the clerk with a rulebook (wall + slip = new wall)
// assertNever              -> the inspector: "a slip with no rule is an emergency"
// FavStateContext          -> channel A: broadcasts the wall (read only)
// FavDispatchContext       -> channel B: broadcasts the slip box (dispatch)
// useFavState              -> a worker tuning in to channel A
// useFavDispatch           -> a worker tuning in to channel B
// FavProvider              -> the owner: holds the wall and runs both channels
// ShowRow                  -> reads the wall AND drops slips
// FavCount                 -> only reads the wall
// ClearFavs                -> only drops slips, never looks at the wall
// ============================================================

// ============================================================
// ORDER OF EVENTS (click "Add to favourites" on Severance)
// ------------------------------------------------------------
// 1. You click: dispatch({ type: "toggle", name: "Severance" }) drops the slip in the box
// 2. React calls favReducer([], slip)
// 3. The clerk sees "toggle", the name is not on the wall, returns ["Severance"]
// 4. FavProvider re-renders with the new wall
// 5. Channel A broadcasts the new wall: ShowRow and FavCount re-render
// 6. Channel B's value (dispatch) is the same function, so ClearFavs is not told anything
// 7. Button now says "Remove from favourites", count says "Favourites: 1 (Severance)"
// ============================================================

// =====================================================================
// 5. The page
// =====================================================================
function Context() {
  return (
    <div>
      <h4>Theme context</h4>
      {/* Step 7: wire it up */}
      <ThemeProvider>
        <Middle /> {/* this is children */}
      </ThemeProvider>
      <h4>Favourites: a state context and a dispatch context</h4>
      {/* Step 8: assemble */}
      <FavProvider>
        <FavDemo />
      </FavProvider>
    </div>
  );
}

export default Context;

// =====================================================================
// 6. In a real app: split the file
// =====================================================================
// This workbook keeps everything in one file so you can read it top to bottom.
// In a real app, each piece gets its own file:
//   theme-context.ts       createContext + the types
//   ThemeProvider.tsx      the provider component
//   use-theme.ts           the custom hook
// Reason: Vite's fast refresh (and the lint rule that protects it) wants a file
// that exports a component to export ONLY components.

// =====================================================================
// 7. Break it on purpose
// =====================================================================
// Two runtime tests (not TypeScript errors):
//  - In Context(), put <ThemeButton /> OUTSIDE <ThemeProvider>. The page
//    crashes with: useTheme must be used inside <ThemeProvider>. That clear
//    message is why the hook checks for null. Put it back after.
//  - Open the browser console and compare: a context with a fake default would
//    show no error at all and do nothing when you click.

// =====================================================================
// 8. Expected output
// =====================================================================
// Theme context: a box saying "Current theme: light" and a "Toggle theme"
//   button. Clicking it switches the box to dark colours and "dark", and back.
// Favourites: three shows, each with "Add to favourites". Adding one changes
//   its button to "Remove from favourites" and the line below shows
//   "Favourites: 1 (Severance)". "Clear favourites" empties the list.
