// ============================================================
// ORDER OF EVENTS (2 of 7): router.tsx, the route list (outer part)
//
// This file is only a list: "this address -> this component".
// It does not run anything. RouterProvider (main.tsx) reads it.
//
//   /                      -> App, and the "/" index line sends you to /hooks
//   /hooks                 -> App + Hooks
//   /router                -> App + Routing
//   /router/shows/3        -> App + Routing + (routes.tsx continues from here)
//   /anything              -> App + NotFound
//
// How to read it:
//   - `children` means "these go INSIDE the parent". The parent (App)
//     has an <Outlet /> where the matching child is placed.
//   - Every chapter in CHAPTERS becomes a route at /<id>. A chapter can bring
//     its own `children` (the "router" chapter does: see routes.tsx).
//
// Previous: main.tsx   |   Next: routes.tsx (the inner part), then App.tsx
// ============================================================
import { createBrowserRouter, Navigate } from "react-router";
import type { RouteObject } from "react-router";
import App from "./App.tsx";
import NotFound from "./NotFound.tsx";
import { CHAPTERS } from "./workbook/chapters.ts";
import type { Chapters } from "./workbook/chapters.ts";

// One route for each chapter. `path` has no slash: it is relative to its parent.
// CHAPTERS keeps exact ids ("hooks"), so not every entry has `children`.
// Widening it to readonly Chapter[] lets us read c.children (it is optional).
const chapters: readonly Chapters[] = CHAPTERS;

const chapterRoutes: RouteObject[] = chapters.map((c) => ({
  path: c.id,
  Component: c.Component,
  children: c.children,
}));

export const router = createBrowserRouter([
  {
    // A layout route: no page of its own. App draws the nav, then an <Outlet /> shows whichever child route matched.
    path: "/",
    Component: App,
    children: [
      // index: true = "the address is exactly /". There is no page for /, so
      // <Navigate> sends the visitor on to /hooks. `replace` swaps the history
      // entry, so the Back button does not bounce them back to / again.
      // just `replace` is the same as `replace={true}`
      { index: true, element: <Navigate to="/hooks" replace /> },
      ...chapterRoutes,
      // "*" matches anything the routes above did not.
      { path: "*", Component: NotFound },
    ],
  },
]);
