# react-core-router

A hands-on workbook for **core React with TypeScript**: hooks in depth, React Router, TanStack Query and Tailwind CSS.

## Chapters

| Part | Topic                                                                              | Status      |
| ---- | ---------------------------------------------------------------------------------- | ----------- |
| 1    | Hooks in depth: `useReducer`, `useContext`, `useMemo`, `useCallback`, custom hooks | Done        |
| 2    | React Router: nested routes, params, protected routes, loaders                     | In progress |
| 3    | TanStack Query: `useQuery`, `useMutation`, caching                                 | Up next     |
| 4    | Tailwind CSS                                                                       | Up next     |

After this: a separate project repo, **tv-show-explorer** (search, routing, caching, deployed).

## Currently learning

- Part 1: Hooks in depth (done)
  - Topic 1: `useReducer` with typed actions
  - Topic 2: `useContext` with types
  - Topic 3: `useMemo`, `useCallback` and `memo`
  - Topic 4: custom hooks, `useLocalStorage` and `useDebounce`
- Part 2: React Router
  - Topic 1: routes, links, layout and `useNavigate` (done)
  - Topic 2: nested routes, params and search params (done)
  - Topic 3: protected routes (next)

## Key points

### Part 1: Hooks in depth

<details>
<summary>Part 1, Topic 1: useReducer</summary>

- **Reducer**: a pure function `(state, action) => newState`. `dispatch(action)` tells it what happened. It never changes the old state and has no random numbers, dates or network calls inside.
- **Typed actions**: a union of objects with a `type` field, such as `{ type: "add"; title: string } | { type: "clearDone" }`. Only some actions carry extra data, and checking `action.type` tells TypeScript which fields exist.
- **Exhaustive `switch`**: end with `default: return assertNever(action)`, where `assertNever(value: never): never`. If a case is missing, TypeScript reports that the leftover action can't be assigned to `never`.
- **Inference**: `useReducer(reducer, initialState)` works out the state and action types from the reducer. Calling it with one argument is an error.
- **Keep the id in the state**: store `nextId` in the state, so the reducer never needs `Math.random` or `Date.now`.
- **StrictMode**: in development React calls the reducer twice for each dispatch to catch impure reducers. It doesn't happen in a production build.
- **Passing `dispatch`**: type the prop as `Dispatch<TodoAction>`, so a child can only send valid actions.
- **`useState` or `useReducer`**: use a reducer when several updates belong together and you want the rules in one place. Keep simple things, such as the text being typed, in `useState`.

</details>

<details>
<summary>Part 1, Topic 2: useContext</summary>

- **Why context**: it lets a component deep in the tree read a value directly, without passing it as a prop through every component in between (prop drilling).
- **The three steps**: `createContext(...)` to make it, `<MyContext value={...}>` to provide a value (older code writes `<MyContext.Provider value={...}>`), and `useContext(MyContext)` to read it.
- **No good default**: `createContext<T>(defaultValue)` needs a starting value, but a real app has none. Don't fake one with `{} as T`. Use `createContext<T | null>(null)` instead.
- **Read it through a custom hook**: `function useTheme(): ThemeContextValue` calls `useContext`, throws a clear error if the value is `null`, and returns the value. Its return type has no `null`, so every reader gets the clean type.
- **Provider owns the state**: `ThemeProvider` holds `useState<Theme>` and shares `{ theme, toggleTheme }`. Provider props are typed `{ children: ReactNode }`.
- **Two contexts for one reducer**: put the state and `dispatch` in separate contexts (`Dispatch<FavAction>` for the second). A component that only dispatches does not re-render when the state changes.
- **New object on every render**: `value={{ theme, toggleTheme }}` is a new object each time, so every reader re-renders when the provider does. `useMemo` and `useCallback` (Topic 3) keep it steady.
- **Real apps use several files**: put the context, the provider and the hook in separate files. A file that exports a component and a hook breaks Vite's fast refresh, and the template's ESLint rule reports it.

</details>

<details>
<summary>Part 1, Topic 3: useMemo, useCallback and memo</summary>

- `useMemo(() => value, [deps])` remembers a calculated value and only recalculates when something in `[deps]` changes.
- `useCallback(fn, [deps])` remembers a function, so it keeps the same identity between renders.
- `memo(Component)` skips re-rendering a component when its props are the same as last time.
- `memo` alone is not enough if you pass a new function each render. The prop looks "changed" every time, so wrap the function in `useCallback`.
- A context value that is a new object each render re-renders every reader. Build it with `useMemo` (and `useCallback` for its functions) to keep it steady.
- Stale dependency trap: if a callback uses `count` but the list is `[]`, it keeps the old `count`. Always list everything the function uses, and trust the ESLint `exhaustive-deps` warning.
- These hooks are a speed tool, not a requirement. Add them when you can see a real problem, not everywhere.
- Both `useMemo` and `useCallback` require the dependency array, and TypeScript errors if you leave it out.
- `memo` props are still type-checked: a missing or wrong-typed prop (like `(id: string) => void` instead of `(id: number) => void`) is a compile error.

</details>

<details>
<summary>Part 1, Topic 4: custom hooks</summary>

- A custom hook is a normal function whose name starts with `use` and that calls other hooks inside.
- It shares the code, not the data. Each component that calls it gets its own state. To share the data itself, use context.
- Hooks go in their own `.ts` file (no JSX). Putting a hook and a component in one file makes the `react-refresh` lint rule report an error.
- `useLocalStorage<T>(key, initial, isValid)` works like `useState` but saves to localStorage. `<T>` is a placeholder for whatever type you store.
- `JSON.parse` returns `any`, so the hook takes a type guard (`isValid`) and only trusts saved data that passes it. Corrupt data falls back to the initial value.
- The hook returns React's own setter, so the updater form `setVisits((v) => v + 1)` still works.
- Return a tuple (`readonly [T, Dispatch<SetStateAction<T>>]`) so callers can name the two parts themselves. Destructuring a third item is a compile error.
- `useDebounce<T>(value, delay)` returns the value only after it stops changing. The cleanup (`clearTimeout`) cancels the old timer on every change. That cancelling is the whole trick.
- Calling `setState` straight inside an effect body triggers the `set-state-in-effect` lint rule. Calling it inside a timer or callback is fine.

</details>

### Part 2: React Router

<details>
<summary>Part 2, Topic 1: routes, links, layout and navigate</summary>

- A single-page app has one HTML file. The router decides which component to show from the URL, without reloading.
- `router.tsx` is the route table: "this URL shows this component". `createBrowserRouter` builds it, and `RouterProvider` (from `react-router/dom`) runs it.
- `<Link to="...">` changes the page without a reload, so React state survives. A plain `<a href>` reloads the whole app and state is lost.
- `<NavLink>` is a `Link` that knows if it is the current page. Its `style` or `className` can be a function that receives `{ isActive }`.
- A layout route (`App.tsx`) draws the shared part, like the nav. `<Outlet />` is the hole where the matching child page appears.
- A route with `index: true` matches the parent's exact path. `<Navigate to="/hooks" replace />` redirects, and `replace` keeps the old URL out of the Back button history.
- The path `"*"` matches any URL nothing else matched. Use it for the "Page not found" page.
- `useNavigate()` changes the page from code, for example after a form is saved. `navigate(-1)` goes back, and `{ replace: true }` swaps the current history entry.
- In JSX, writing just `replace` is the same as `replace={true}`
- `useLocation()` gives `pathname` and `search`. The URL is state you can share: `/router?view=b` opens the same view for anyone.
- Every chapter in `CHAPTERS` becomes a route and a nav link, so adding a chapter needs only one line.
- TypeScript checks `to` (it must be a path string or object, and it is required) and `isActive`. It cannot check that a path matches a real route, so a typo lands on the "not found" page.
- A file that exports a component and something else (like the router) breaks fast refresh, so `NotFound` lives in its own file.

</details>

<details>
<summary>Part 2, Topic 2: nested routes and params</summary>

- Routes can go inside other routes. `children` means "these go inside the parent". The parent needs an `<Outlet />` where the matching child appears.
- Here there are three levels, each with its own `<Outlet />`: `App` holds the chapter, `Nested` holds `ShowsLayout`, and `ShowsLayout` holds `ShowsIndex` or `ShowDetail`.
- A part of a path that starts with a colon is a variable. `path: ":showId"` matches `/2`, `/99` and `/abc`.
- `useParams<"showId">()` reads it. The name in the angle brackets must match the path, and a misspelt name is a compile error.
- Params are always text, and any of them may be missing. TypeScript types them as `string | undefined`, so convert with `Number(showId)` and handle the "not found" case.
- `useSearchParams()` reads and writes the `?q=dark` part of the address. `searchParams.get("q")` is `string | null`, because the key may not be there.
- Path param says which thing (`/shows/2`). Search param says how to show it (`?q=dark`). Use search params for filters and search text, so a reload or a shared link looks the same.
- `setSearchParams({}, { replace: true })` with an empty object removes `?q=` from the address. `replace` stops every key press from adding a history entry.
- Relative links: `to="shows"` is added to the current route, and `to=".."` goes one route up. `NavLink` can take an object, `{ pathname, search }`, to keep the filter when you click a show.
- An index route (`index: true`) is what shows at the parent's exact path. An index route cannot have `children`, and TypeScript reports that.
- TypeScript cannot see the route table, so a param name that does not match the path, or a link to a show that is not in the data, only fails in the browser.

- How the pages nest for `/router/shows/3`: each level's `<Outlet />` holds the next one.

  ```
  App
  └─ nav + <Outlet>
     └─ Routing
        └─ Topic 2 section
           └─ Nested: links + <Outlet>
              └─ ShowsLayout: search + list + <Outlet>
                 └─ ShowDetail: "Dark"
  ```

</details>

## React performance hooks: quick reference

### Overview

| Tool          | Type          | What it does                       | Compares         | Runs when                  |
| ------------- | ------------- | ---------------------------------- | ---------------- | -------------------------- |
| `useMemo`     | Hook          | Caches a **calculated value**      | Dependency array | During render              |
| `useCallback` | Hook          | Caches a **function**              | Dependency array | During render              |
| `memo`        | Wrapper (HOC) | Skips re-rendering a **component** | Props (shallow)  | When the parent re-renders |
| `useEffect`   | Hook          | Runs a **side effect**             | Dependency array | After render               |

### `useMemo` vs `useEffect`

|                                 | `useMemo`                                              | `useEffect`                                       |
| ------------------------------- | ------------------------------------------------------ | ------------------------------------------------- |
| Purpose                         | Compute derived data                                   | Sync with the outside world                       |
| Runs                            | During render                                          | After render (after paint)                        |
| Returns                         | A value used in JSX                                    | Nothing (or a cleanup function)                   |
| Must be pure                    | Yes                                                    | No                                                |
| Typical uses                    | Filtering or sorting a big list, expensive calculation | Fetching data, timers, subscriptions, DOM changes |
| Performance tool                | Yes                                                    | No                                                |
| Set state inside to derive data | Not needed                                             | Avoid: causes an extra render                     |

### `memo` vs `useMemo`

|                | `memo`                                 | `useMemo`                                 |
| -------------- | -------------------------------------- | ----------------------------------------- |
| What is it     | Wrapper around a component             | Hook used inside a component              |
| What it caches | Rendered output of the component       | A calculated value                        |
| What it checks | Props                                  | Dependency array                          |
| Effect         | Skips re-render if props are unchanged | Skips recalculation if deps are unchanged |
| Example        | `const Row = memo(RowBase)`            | `useMemo(() => filter(items, q), [q])`    |

### When to use which

| You want to...                                              | Use           |
| ----------------------------------------------------------- | ------------- |
| Avoid repeating an expensive calculation                    | `useMemo`     |
| Fetch data, start a timer, add an event listener            | `useEffect`   |
| Stop a child re-rendering when its props are unchanged      | `memo`        |
| Keep a function reference stable for a `memo` child         | `useCallback` |
| Keep an object or array reference stable for a `memo` child | `useMemo`     |

### Rules of thumb

- If a value can be worked out from props and state, calculate it during render. Do not use `useEffect` plus `setState` for it.
- `memo` only helps if the props are actually stable. New functions, objects, or arrays created on every render defeat it, so pair it with `useCallback` or `useMemo`.
- `useMemo`, `useCallback`, and `memo` are performance hints. The code must still be correct without them.
- Add them after you measure or notice slowness, not by default.

## Tech

React, TypeScript, Vite, ESLint. Router, React Router 8, TanStack Query and Tailwind CSS are added in later parts.

## Project layout

```
react-core-router/
├── src/
│   ├── main.tsx                   app entry: starts the router (RouterProvider)
│   ├── router.tsx                 route table: URL -> page (chapters can have child routes)
│   ├── App.tsx                    layout: nav links + <Outlet />
│   ├── NotFound.tsx               page for the "*" route
│   ├── index.css                  template styles
│   └── workbook/
│       ├── chapters.ts            the list of chapters (one line per route and nav link)
│       ├── 01-hooks/
│       │   ├── Hooks.tsx          the Part 1 page, one section per topic
│       │   ├── Reducer.tsx        Topic 1: useReducer with typed actions
│       │   ├── Context.tsx        Topic 2: useContext with types
│       │   ├── Memo.tsx           Topic 3: useMemo, useCallback, memo, steady context values
│       │   ├── Custom.tsx         Topic 4: demo page for custom hooks
│       │   ├── useLocalStorage.ts Topic 4: useState that survives a reload
│       │   └── useDebounce.ts     Topic 4: value that updates after you stop typing
│       └── 02-router/
│           ├── Routing.tsx        the Part 2 page, one section per topic
│           ├── Basics.tsx         Topic 1: routes, links, layout, navigate
│           ├── Nested.tsx         Topic 2: nested routes and params (section page)
│           ├── Shows.tsx          Topic 2: ShowsLayout, ShowsIndex, ShowDetail
│           ├── showsData.ts       Topic 2: the demo data
│           └── routes.tsx         Topic 2: child routes for /router/...
├── package.json
├── tsconfig.json
└── README.md
```

## Run the app

Needs Node 22.22 or newer (React Router v8).
Each chapter has its own URL: /hooks and /router.

```bash
npm install
npm run dev        # start the dev server
npx tsc -b         # type-check (npm run dev does not do this)
npm run lint       # lint
npm run build      # type-check and build for production
```
