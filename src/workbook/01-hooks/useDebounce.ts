// Part 1, Topic 4: a custom hook that waits until a value stops changing.
// Typing "react" fast changes the value 5 times. The debounced value changes
// ONCE, 300 ms after the last key press. Useful for search boxes, so you do
// not call an API on every letter.

import { useEffect, useState } from "react";

// <T> again: debounce a string, a number, an object... you get the same type back.
export function useDebounce<T>(value: T, delay = 300): T {
  const [debounced, setDebounced] = useState<T>(value);

  useEffect(() => {
    const id = setTimeout(() => setDebounced(value), delay);
    // Cleanup: if value changes before the timer fires, cancel the old timer.
    // This cancelling is the whole trick.
    return () => clearTimeout(id);
  }, [value, delay]);

  return debounced;
}
