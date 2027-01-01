// ============================================================
// ORDER OF EVENTS (5 of 7): Nested.tsx, the Topic 2 section
//
// It draws the three links, the "Address:" line, and its own <Outlet />.
// The router puts the next matching route into that slot: ShowsLayout.
// The links are relative: to="shows" means /router/shows, because this
// component is inside the /router route.
//
// Previous: Routing.tsx   |   Next: Shows.tsx (ShowsLayout)
// ============================================================

// Part 2, Topic 2: nested routes and params
// Files for this topic:
//   showsData.ts   the data
//   Shows.tsx      ShowsLayout, ShowsIndex, ShowDetail (the pages)
//   routes.tsx     which address shows which page, and who goes inside whom
//   Nested.tsx     this file: the Topic 2 section, with a slot for the nested pages

import { Link, Outlet, useLocation } from "react-router";

// =====================================================================
// 1. Plain React first (no TypeScript)
// =====================================================================
// Routes can go INSIDE other routes (nested routes). You already did this once:
// App is the outer route and each chapter is inside its <Outlet />.
// Now it goes one level deeper:
//
//   /router                  Routing page (Part 2), this file is inside it
//   /router/shows            ShowsLayout  (search box + list)
//   /router/shows/2          ShowsLayout  + ShowDetail inside ITS <Outlet />
//
// Each level has its own <Outlet />:
//   App's Outlet       holds the chapter (Routing)
//   Nested's Outlet    holds ShowsLayout
//   ShowsLayout's Outlet holds ShowsIndex or ShowDetail
//
// URL params: a path part that starts with a colon is a variable.
//   path: ":showId"   matches /2, /99, /abc. useParams() gives { showId: "2" }.
// The value is always TEXT. Turn it into a number yourself, and handle
// the case where it does not exist.
//
// Search params: the ?q=dark part of the address. useSearchParams() reads and
// writes it. Use them for things like filters and search text, so the page can
// be shared or reloaded and still look the same.
//
// Path params vs search params:
//   path param    says WHICH thing        /shows/2        (required, one thing)
//   search param  says HOW to show it     ?q=dark         (optional, filters and sorting)

// =====================================================================
// 2. The section
// =====================================================================
function Nested() {
  const location = useLocation();

  return (
    <div>
      <p>
        {/* relative link: "shows" is added to the route this component is in (/router) */}
        <Link to="shows">Open the shows pages</Link>
        {" | "}
        <Link to="shows/3">Open Dark directly</Link>
        {" | "}
        <Link to="shows/99">A show that does not exist</Link>
      </p>
      <p>
        Address: <code>{location.pathname + location.search}</code>
      </p>
      {/* the matching child route (ShowsLayout) appears here */}
      <Outlet />
    </div>
  );
}

export default Nested;

// =====================================================================
// 3. Expected output
// =====================================================================
// Open http://localhost:5173/router and scroll to Topic 2.
//
// A. Nested routes
//    1. Click "Open the shows pages".      You see: the address is /router/shows, a search
//                                          box, four titles, and "Pick a show from the list."
//    2. Click "Dark" in the list.                   You see: the address is /router/shows/3, "Dark"
//                                          appears on the right, and the list stays on the left.
//    3. Click "Close".                     You see: back to /router/shows.
//
// B. Path params
//    1. Click "A show that does not exist". You see: 'No show with id "99".'
//    2. Type /router/shows/abc yourself.    You see: 'No show with id "abc".'
//
// C. Search params
//    1. Go to /router/shows and type "dark".  You see: the address becomes ?q=dark and
//                                             only Dark is in the list.
//    2. Click "Dark" in the list.                      You see: /router/shows/3?q=dark, the filter is kept.
//    3. Reload the page.                      You see: the same filter and the same show.
//    4. Clear the search box.                 You see: ?q= is gone from the address.
//    5. Type "zzz".                           You see: 'No show matches "zzz".'
