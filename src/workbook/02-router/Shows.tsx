// ORDER OF EVENTS (6 of 7): ShowsLayout
// 1. Reads ?q=dark with useSearchParams and filters the list from showsData.ts.
// 2. Draws the search box, the list, and its own <Outlet />.
// 3. The router puts ShowsIndex or ShowDetail in that slot.
// It stays on screen when you pick another show, so the search box and
// the filter are not reset.
// Previous: Nested.tsx   |   Next: ShowDetail (or ShowsIndex)

// ORDER OF EVENTS (7 of 7): ShowDetail, the last one in the chain
// 1. useParams gives showId = "3" (text, or undefined).
// 2. Number("3") is 3. It finds that show in showsData.ts.
// 3. If there is no such show (99, abc), it shows "No show with id ...".
// Nothing below this: there is no <Outlet /> here.
// Previous: ShowsLayout

// Part 2, Topic 2: the pages of the nested "shows" routes.
//
//   /router/shows          ShowsLayout (list on the left) + ShowsIndex in its Outlet
//   /router/shows/2        ShowsLayout (list on the left) + ShowDetail in its Outlet
//   /router/shows?q=dark   the list is filtered by the address
//
// These are connected to URLs in routes.tsx.

import {
  Link,
  NavLink,
  Outlet,
  useParams,
  useSearchParams,
} from "react-router";
import { SHOWS } from "./showsData.ts";

// The outer part: a search box and the list. <Outlet /> is where the
// chosen child (ShowsIndex or ShowDetail) is shown.
export function ShowsLayout() {
  // useSearchParams is like useState, but the value lives in the address: ?q=dark
  // searchParams.get("q") is string | null (null = there is no q in the address).
  const [searchParams, setSearchParams] = useSearchParams();
  const query = searchParams.get("q") ?? "";

  const visible = SHOWS.filter((s) =>
    s.title.toLowerCase().includes(query.toLowerCase()),
  );

  return (
    <div style={{ display: "flex", gap: 24 }}>
      <div>
        <input
          value={query}
          onChange={(e) => {
            const text = e.target.value;
            // Empty search: remove ?q from the address instead of leaving "?q="
            setSearchParams(text ? { q: text } : {}, { replace: true });
          }}
          placeholder="Search shows"
        />
        <ul style={{ listStyle: "none", padding: 0 }}>
          {visible.map((show) => (
            <li key={show.id}>
              {/* A relative link: "2" is added to where this route is (/router/shows).
                  The search part is copied, so the filter is kept when you pick a show. */}
              <NavLink
                to={{
                  pathname: String(show.id),
                  search: searchParams.toString(),
                }}
                style={({ isActive }) => ({
                  fontWeight: isActive ? "bold" : "normal",
                })}
              >
                {show.title}
              </NavLink>
            </li>
          ))}
        </ul>
        {visible.length === 0 && <p>No show matches "{query}".</p>}
      </div>
      <div>
        <Outlet />
      </div>
    </div>
  );
}

// Shown at /router/shows (the index route): nothing is chosen yet.
export function ShowsIndex() {
  return <p>Pick a show from the list.</p>;
}

// Shown at /router/shows/:showId
export function ShowDetail() {
  // Everything in the address is text, and any part may be missing, so
  // TypeScript types showId as string | undefined. The "showId" in useParams<"showId">
  // must match the path ":showId" in routes.tsx. A misspelt name here is a compile error.
  const { showId } = useParams<"showId">();

  // Number("2") is 2, Number("abc") is NaN, Number(undefined) is NaN.
  // NaN matches no show, so an unknown id falls through to "not found".
  const show = SHOWS.find((s) => s.id === Number(showId));

  if (!show) {
    return (
      <div>
        <p>No show with id "{showId}".</p>
        <Link to="..">Back to the list</Link>
      </div>
    );
  }

  return (
    <div>
      <h4>{show.title}</h4>
      <p>
        {show.year} · {show.genre}
      </p>
      {/* ".." means "one route up": from shows/:showId back to shows */}
      <Link to="..">Close</Link>
    </div>
  );
}
