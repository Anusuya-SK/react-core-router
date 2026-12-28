# react-core-router

A hands-on workbook for **core React with TypeScript**: hooks in depth, React Router, TanStack Query and Tailwind CSS.

## Chapters

| Part | Topic                                                                              | Status      |
| ---- | ---------------------------------------------------------------------------------- | ----------- |
| 1    | Hooks in depth: `useReducer`, `useContext`, `useMemo`, `useCallback`, custom hooks | In progress |
| 2    | React Router: nested routes, params, protected routes, loaders                     | Up next     |
| 3    | TanStack Query: `useQuery`, `useMutation`, caching                                 | Up next     |
| 4    | Tailwind CSS                                                                       | Up next     |

After this: a separate project repo, **tv-show-explorer** (search, routing, caching, deployed).

## Currently learning

- Part 1: Hooks in depth
  - Topic 1: `useReducer` with typed actions (done)
  - Topic 2: `useContext` with types (done)
  - Topic 3: `useMemo` and `useCallback` (next)

## Key points

### Part 1: Hooks in depth

<details>
<summary>Topic 1: useReducer</summary>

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

## Tech

React, TypeScript, Vite, ESLint. Router, TanStack Query and Tailwind CSS are added in later parts.

## Project layout

```
react-core-router/
├── src/
│   ├── main.tsx                  app entry (from the Vite template)
│   ├── App.tsx                   tabbed page: one tab per chapter
│   ├── index.css                 template styles
│   └── workbook/
│       ├── chapters.ts           the list of chapters (one line per tab)
│       └── 01-hooks/
│           ├── Hooks.tsx         the Part 1 page, one section per topic
│           └── Reducer.tsx       Topic 1: useReducer with typed actions
│           ├── Context.tsx       Topic 2: useContext with types
├── package.json
├── tsconfig.json
└── README.md
```

## Run the app

Needs Node 22.22 or newer (React Router v8).

```bash
npm install
npm run dev        # start the dev server
npx tsc -b         # type-check (npm run dev does not do this)
npm run lint       # lint
npm run build      # type-check and build for production
```
