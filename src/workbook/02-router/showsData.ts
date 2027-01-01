// Not a step: plain data that ShowsLayout (step 6) and ShowDetail (step 7) read.
// Plain data for the Topic 2 demo. No API yet: that comes in Part 3.

export interface Show {
  readonly id: number;
  readonly title: string;
  readonly year: number;
  readonly genre: string;
}

export const SHOWS: readonly Show[] = [
  { id: 1, title: "The Office", year: 2005, genre: "Comedy" },
  { id: 2, title: "Severance", year: 2022, genre: "Thriller" },
  { id: 3, title: "Dark", year: 2017, genre: "Mystery" },
  { id: 4, title: "Breaking Bad", year: 2008, genre: "Crime" },
];
