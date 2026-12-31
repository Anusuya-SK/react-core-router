// ============================================================
// ORDER OF EVENTS (3 of 4): App.tsx, the outer frame
//
// The router found a match, and App is the outer part of it.
// App runs and draws two things:
//   1. The nav: one <NavLink> per chapter. NavLink changes the address bar
//      WITHOUT reloading, and tells us if it is the current page (isActive).
//   2. <Outlet />: an empty slot. The router puts the matching inner
//      page here (Hooks, Routing or NotFound).
//
// When you click another link, App stays. Only what is inside
// <Outlet /> changes.
//
// Previous: router.tsx   |   Next: the page inside the Outlet,
// for example workbook/02-router/Routing.tsx
// ============================================================
import { NavLink, Outlet } from "react-router";
import { CHAPTERS } from "./workbook/chapters.ts";

const App = () => {
  return (
    <div>
      <nav aria-label="Chapters" style={{ padding: "12px 12px 0" }}>
        {CHAPTERS.map((c) => (
          <NavLink
            key={c.id}
            to={`/${c.id}`}
            // NavLink tells you if it is the current page. The function gets { isActive }.
            style={({ isActive }) => ({
              display: "inline-block",
              padding: "8px 14px",
              marginRight: 6,
              marginBottom: 20,
              textDecoration: "none",
              fontWeight: isActive ? "bold" : "normal",
              borderBottom: isActive
                ? "3px solid currentColor"
                : "3px solid transparent",
            })}
          >
            {c.title}
          </NavLink>
        ))}
      </nav>
      <main>
        <Outlet />
      </main>
    </div>
  );
};

export default App;
