// Part 2: React Router
// One page for the whole part. Each topic is its own file in this folder.
//
//   Topic 1  routes, links, layout, navigate   Basics.tsx
//   Topic 2  nested routes and params
//   Topic 3  protected routes
//   Topic 4  loaders
//
// ORDER OF EVENTS (4 of 4): this page appears inside App's <Outlet />.
// It shows one Section for each topic. Topic 1 is Basics.tsx.
// Previous: App.tsx

import type { ReactNode } from "react";
import Basics from "./Basics.tsx";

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
    </div>
  );
}

export default Routing;
