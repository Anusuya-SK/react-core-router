// Part 1, Topic 4: custom hooks
// Files for this topic:
//   useLocalStorage.ts   useState that survives a page reload
//   useDebounce.ts       a value that updates after you stop typing
//   Custom.tsx           this demo page

import { useEffect, useState } from "react";
import { useDebounce } from "./useDebounce.ts";
import { useLocalStorage } from "./useLocalStorage.ts";

// =====================================================================
// 1. Plain React first (no TypeScript)
// =====================================================================
// A custom hook is a normal function that:
//   - has a name starting with "use" (React and ESLint rely on this), and
//   - calls other hooks inside (useState, useEffect, ...).
// Use one when two components repeat the same state + effect code. The hook
// shares the CODE, not the data: each component calling it has its own state.
// To share the data itself, use context (Topic 2).

// =====================================================================
// 2. Type guards for useLocalStorage
// =====================================================================
function isString(value: unknown): value is string {
  return typeof value === "string";
}

function isNumber(value: unknown): value is number {
  return typeof value === "number";
}

function isStringArray(value: unknown): value is string[] {
  return Array.isArray(value) && value.every((v) => typeof v === "string");
}

// =====================================================================
// 3. useLocalStorage in use
// =====================================================================
function SavedForm() {
  // T is worked out from the arguments: string, number, string[].
  const [name, setName] = useLocalStorage("topic4-name", "", isString);
  const [visits, setVisits] = useLocalStorage("topic4-visits", 0, isNumber);
  const [notes, setNotes] = useLocalStorage<string[]>(
    "topic4-notes",
    [],
    isStringArray,
  );
  const [draft, setDraft] = useState("");

  return (
    <div>
      <input
        value={name}
        onChange={(e) => setName(e.target.value)}
        placeholder="Your name"
      />
      <p>Hello, {name || "stranger"}</p>

      {/* setCount(5);              // normal form: "set it to 5"
        setCount((c) => c + 1);   // updater form: "take the current count, add 1" */}
      {/* the updater form works too, because the hook returns React's own setter */}
      <button onClick={() => setVisits((v) => v + 1)}>
        Clicked {visits} times (saved){" "}
      </button>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (!draft.trim()) return;
          setNotes((n) => [...n, draft.trim()]);
          setDraft("");
        }}
      >
        <input
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder="Add a note"
        />
        <button type="submit">Add</button>
        <button onClick={() => setNotes([])}>Clear</button>
      </form>
      <ul>
        {notes.map((note, index) => {
          return <li key={index}>{note}</li>;
        })}
      </ul>
      <p>Reload the page: everything above is still here.</p>
    </div>
  );
}

// =====================================================================
// 4. useDebounce in use
// =====================================================================
function DebouncedSearch() {
  const [text, setText] = useState("");
  const debounced = useDebounce(text, 500); // type: string

  useEffect(() => {
    if (debounced === "") return;
    // this is where a real app would call an API.
    // (Do not setState here just to count: the lint rule set-state-in-effect complains.)
    console.log(`search for ${debounced}`);
  }, [debounced]);

  return (
    <div>
      <input
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="Type fast"
      />
      <p>Typing: {text}</p>
      <p>Debounced: {debounced}</p>
    </div>
  );
}

// =====================================================================
// 5. The page
// =====================================================================
function Custom() {
  return (
    <div>
      <h4>useLocalStorage&lt;T&gt;</h4>
      <SavedForm />
      <h4>useDebounce&lt;T&gt;</h4>
      <DebouncedSearch />
    </div>
  );
}

export default Custom;

// =====================================================================
// 6. Expected output
// =====================================================================
// Type a name, click the button twice, add a note, reload: all three come back.
// Open DevTools > Application > Local Storage to see topic4-name, -visits, -notes.
// Type "react" quickly: "Typing" updates per key, "Debounced" updates once about
// half a second after you stop, and the console logs "search for: react" once.

// ============================================================
// ORDER OF EVENTS: saving notes in localStorage
// ------------------------------------------------------------
// STEP 1: First visit (nothing saved)
//   1. SavedForm renders and calls the hook.
//   2. Inside, useState runs its starter function once.
//   3. localStorage.getItem("topic4-notes") gives null, so the hook returns [].
//   4. notes is [], so the page shows an empty list.
//   5. After the render, the effect runs and saves JSON.stringify([]),
//      which is the text "[]".
//
// STEP 2: You type "first" and press Enter
//   1. The form's onSubmit runs: setNotes((n) => [...n, draft.trim()]).
//   2. This is the updater form. n is the current notes ([]),
//      and the result is ["first"].
//   3. React re-renders, and notes is now ["first"].
//   4. The list shows "first".
//
// STEP 3: The hook saves it
//   1. The effect has [key, value] as its list, and value just changed.
//   2. So the effect runs again:
//      localStorage.setItem("topic4-notes", JSON.stringify(["first"])).
//   3. localStorage now holds the text ["first"].
//      localStorage can only store text, which is why JSON.stringify is needed.
//
// STEP 4: You add "second"
//   The same thing happens. The list becomes ["first", "second"],
//   and the effect saves it again.
//   Each save replaces the old one under the same key.
//
// STEP 5: You reload the page
//   1. All React state is gone, so the component starts fresh.
//   2. The hook's starter function reads localStorage.getItem("topic4-notes")
//      and gets the text ["first","second"].
//   3. JSON.parse turns it back into a real array.
//      Its type is unknown at this point.
//   4. isStringArray(parsed) checks that it is an array and every item
//      is a string. It passes, so the hook starts with ["first", "second"].
//   5. Your notes appear without anyone adding them.
// ============================================================
