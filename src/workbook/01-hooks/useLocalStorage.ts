// Part 1, Topic 4: a custom hook that works like useState but saves to localStorage.
// Hooks live in their own .ts file (no JSX in here), so the component files
// stay clean and the react-refresh lint rule is happy.

import { useEffect, useState } from "react";
import type { Dispatch, SetStateAction } from "react";

// A custom hook is just a function whose name starts with "use" and that
// calls other hooks inside. Nothing more. Each component that calls it gets
// its OWN copy of the state.
//
// <T> is a placeholder for "whatever type the caller stores": string, number,
// string[], an object... The hook works for all of them, and TypeScript keeps
// the result typed correctly.
//
// isValid is a type guard (same idea as the Todo app's isTodoArray).
// localStorage can hold anything, and JSON.parse returns `any`, so we only
// trust the saved value if isValid says it really is a T.

export function useLocalStorage<T>(
  key: string,
  initialValue: T,
  isValid: (value: unknown) => value is T,
): readonly [T, Dispatch<SetStateAction<T>>] {
  const [value, setValue] = useState<T>(() => {
    try {
      const raw = localStorage.getItem(key);
      if (raw === null) return initialValue;
      const parsed: unknown = JSON.parse(raw);
      return isValid(parsed) ? parsed : initialValue;
    } catch {
      return initialValue; // bad JSON, or storage is blocked
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // storage full or blocked: keep working without saving
    }
  }, [key, value]);

  // The return type is a tuple (a fixed-length array), like useState's.
  // Without the explicit type, TypeScript would guess (T | Dispatch<...>)[]
  // and destructuring would give you a union instead of two separate types.
  return [value, setValue];
}
