// ============================================================
// ORDER OF EVENTS (2 of 4): router.tsx, the route list
//
// This file is only a list: "this address -> this component".
// It does not run anything. RouterProvider (main.tsx) reads it.
//
//   /          -> App is the outer frame, and the "/" index line sends you to /hooks
//   /hooks     -> App (outer) + Hooks (inner)
//   /router    -> App (outer) + Routing (inner)
//   /anything  -> App (outer) + NotFound (inner)
//
// How to read it:
//   - `children` means "these go INSIDE the parent". The parent (App)
//     has an <Outlet /> where the matching child is placed.
//   - So for /router the router builds: <App><Routing /></App>
//   - Every chapter in CHAPTERS becomes a route at /<id> automatically.
//
// Previous: main.tsx   |   Next: App.tsx (the outer frame)
// ============================================================
import { createBrowserRouter, Navigate } from "react-router";
import type { RouteObject } from "react-router";
import App from "./App.tsx";
import NotFound from "./NotFound.tsx";
import { CHAPTERS } from "./workbook/chapters.ts";

// One route for each chapter. `path` has no slash: it is relative to its parent.
const chapterRoutes: RouteObject[] = CHAPTERS.map((c) => ({
  path: c.id,
  Component: c.Component,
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
