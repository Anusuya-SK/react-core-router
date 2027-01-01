// Part 2: React Router
// One page for the whole part. Each topic is its own file in this folder.
//
//   Topic 1  routes, links, layout, navigate   Basics.tsx
//   Topic 2  nested routes and params          Nested.tsx
//   Topic 3  protected routes
//   Topic 4  loaders
//
// ORDER OF EVENTS (4 of 7): Routing.tsx, the Part 2 chapter page.
// It appears inside App's <Outlet />. It draws one Section for each topic.
// Topic 1 is Basics.tsx. Topic 2 is Nested.tsx, which holds the next slot.
// Previous: App.tsx   |   Next: Nested.tsx

import type { ReactNode } from "react";
import Basics from "./Basics.tsx";
import Nested from "./Nested.tsx";

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section
      style={{
        border: "1px solid #8884",
        borderRadius: 8,
        padding: 12,
        margin: "12px 0",
      }}
    >
      <h3>{title}</h3>
      {children}
    </section>
  );
}

function Routing() {
  return (
    <div style={{ padding: "0 12px" }}>
      <h2>Part 2: React Router</h2>
      <Section title="Topic 1: routes, links, layout and navigate">
        <Basics />
      </Section>
      <Section title="Topic 2: nested routes and params">
        <Nested />
      </Section>
    </div>
  );
}

export default Routing;
