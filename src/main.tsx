// ============================================================
// ORDER OF EVENTS (1 of 4): main.tsx, where the app starts
//
// 1. The browser loads index.html, which has an empty <div id="root">.
// 2. This file runs. It gives the route list (`router`) to <RouterProvider>.
// 3. RouterProvider reads the address bar (for example /router).
//    It does not show a page by itself: it asks the route list what to show.
//
// Next: router.tsx (the route list)
// ============================================================

import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { RouterProvider } from "react-router/dom";
import "./index.css";
import { router } from "./router.tsx";

// RouterProvider replaces <App />: it reads the URL and shows the matching route.
// (In "data mode", RouterProvider comes from "react-router/dom", the router from "react-router".)
createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <RouterProvider router={router} />
  </StrictMode>,
);
