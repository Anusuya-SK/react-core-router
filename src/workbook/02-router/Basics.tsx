// Part 2, Topic 1: routes, links, layout and navigate
// Files for this topic (outside this folder): src/router.tsx, src/App.tsx, src/main.tsx.
// Read those three first, then come back here.

import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router";

// =====================================================================
// 1. Plain React first (no TypeScript)
// =====================================================================
// A single-page app has ONE html file. Clicking a normal link <a href> asks the
// server for a new page: the browser reloads and all React state is lost.
//
// React Router changes what is shown WITHOUT a reload:
//   - router.tsx is a table: "this URL -> this component".
//   - <Link to="/x"> changes the URL and the page, with no reload.
//   - <NavLink> is a Link that knows whether it is the current page (used in App.tsx).
//   - A layout route (App.tsx) draws the shared part (the nav), and <Outlet />
//     is the hole where the matching child page appears.
//   - useNavigate() gives a function to change the page from code, for example
//     after a form is saved.
//   - useLocation() tells you the current pathname and ?search part.
//   - path "*" catches every URL that nothing else matched (a 404 page).
//
// The URL is state you can share: send someone /router?view=b and they land
// on the same page. That is the main reason to use a router.

// =====================================================================
// 2. Link keeps state, <a> loses it
// =====================================================================
function ReloadTest() {
  const [count, setCount] = useState(0);
  const location = useLocation(); // { pathname, search, hash, state, key }

  return (
    <div>
      <button onClick={() => setCount((c) => c + 1)}>Count: {count}</button>
      <p>
        Now at: <code>{location.pathname + location.search}</code>
      </p>
      <p>
        <Link to="/router?view=a">Link to ?view=a</Link>
        {" | "}
        <Link to="/router?view=b">Link to ?view=b</Link>
        {" | "}
        {/* a plain <a> asks the server for a new page: the app reloads and count goes back to 0 */}
        <a href="/router?view=c">Plain a to ?view=c</a>
      </p>
      <p>Press the count button a few times, then try each link.</p>
    </div>
  );
}

// =====================================================================
// 3. useNavigate: change the page from code
// =====================================================================
function Buttons() {
  const navigate = useNavigate();
  return (
    <div>
      <button onClick={() => navigate("/hooks")}>Go to Part 1</button>{" "}
      <button onClick={() => navigate(-1)}>
        Back (like the browser button)
      </button>{" "}
      {/* replace: true swaps the current entry in the browser's history list instead of
          adding a new one. So Back goes to the page BEFORE the one that was replaced. 
          just `replace` is the same as `replace={true}` */}
      <button
        onClick={() => navigate("/router?view=replaced", { replace: true })}
      >
        Replace the URL
      </button>
    </div>
  );
}

// =====================================================================
// 4. The not-found route
// =====================================================================
function NotFoundLink() {
  return (
    <p>
      <Link to="/this-page-does-not-exist">
        Open a URL that no route matches
      </Link>
    </p>
  );
}

// =====================================================================
// 5. The page
// =====================================================================
function Basics() {
  return (
    <div>
      <h4>Link versus a plain a tag</h4>
      <ReloadTest />
      <h4>useNavigate</h4>
      <Buttons />
      <h4>The "*" route</h4>
      <NotFoundLink />
    </div>
  );
}

export default Basics;

// =====================================================================
// 6. Expected output
// =====================================================================
// Open /router. Press Count a few times:
//   - "Link to ?view=a" and "?view=b" change the "Now at" text and the count stays.
//   - "Plain a to ?view=c" reloads the page and the count goes back to 0.
// "Go to Part 1" opens /hooks. Click "2. React Router" then "Back": you return to /hooks.
//  Replace: the entry in the history list is swapped, not added
//    1. Click "Link to ?view=a", then "Link to ?view=b".  (history: ...a, b)
//    2. Click "Replace the URL".                You see: the address is ?view=replaced.
//                                               (history: ...a, replaced. The "b" entry is gone.)
//    3. Click the browser Back button.          You see: ?view=a, not ?view=b.

// Open a URL that no route matches: you see "Page not found" inside the same nav layout.
// Type the address /nope in the browser: same page. Type /: you are sent to /hooks.
