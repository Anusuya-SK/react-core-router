// ============================================================
// ORDER OF EVENTS (2 of 7, continued): routes.tsx, the route list (inner part)
//
// The list for everything under /router. chapters.ts hands it to the
// "router" chapter as its `children`, and router.tsx puts it in the table.
//
//   /router/shows          -> ShowsLayout, with ShowsIndex inside it
//   /router/shows/3        -> ShowsLayout, with ShowDetail inside it (showId = "3")
//
// ":showId" is a variable part of the address. ?q=dark is NOT part of
// matching: it is read later with useSearchParams.
//
// Previous: router.tsx   |   Next: App.tsx (the outermost page to run)
// ============================================================

import type { RouteObject } from "react-router";
import { ShowDetail, ShowsIndex, ShowsLayout } from "./Shows.tsx";

export const routingChildren: RouteObject[] = [
  {
    path: "/shows",
    Component: ShowsLayout,
    children: [
      { index: true, Component: ShowsIndex },
      { path: ":showId", Component: ShowDetail },
    ],
  },
];
