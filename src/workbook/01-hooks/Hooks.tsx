// Part 1: Hooks in depth
// One page for the whole part. Each topic is its own file in this folder.
//
//   Topic 1  useReducer        Reducer.tsx
//   Topic 2  useContext        Context.tsx
//   Topic 3  useMemo / useCallback    Memo.tsx
//   Topic 4  custom hooks      Custom.tsx

import type { ReactNode } from "react";
import Reducer from "./Reducer";
import Context from "./Context";
import Memo from "./Memo";
import Custom from "./Custom";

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

function Hooks() {
  return (
    <div>
      <h2>Part 1: Hooks in depth</h2>
      <Section title="Topic 1: useReducer">
        <Reducer />
      </Section>
      <Section title="Topic 2: useContext">
        <Context />
      </Section>
      <Section title="Topic 3: useMemo, useCallback and memo">
        <Memo />
      </Section>
      <Section title="Topic 4: custom hooks">
        <Custom />
      </Section>
    </div>
  );
}

export default Hooks;
