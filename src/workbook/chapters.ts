// The list of chapters. App.tsx shows one tab for each entry.
// To add a chapter: import its component and add one line to CHAPTERS.

import type { ComponentType } from "react";
import Hooks from "./01-hooks/Hooks.tsx";
import Routing from "./02-router/Routing.tsx";

interface Chapters {
  id: string;
  title: string;
  Component: ComponentType;
}

// `as const satisfies` keeps the exact ids ("hooks"), and still checks the shape of each entry
export const CHAPTERS = [
  { id: "hooks", title: "1.Hooks in depth", Component: Hooks },
  { id: "router", title: "2. React Router", Component: Routing },
] as const satisfies readonly Chapters[];

// "hooks" | ... : built from the list, so it can never go out of date
export type ChapterId = (typeof CHAPTERS)[number]["id"];
