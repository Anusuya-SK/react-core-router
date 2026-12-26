// Part 1, Topic 1: useReducer with typed actions

import { useReducer, useState } from "react";
import type { Dispatch, SubmitEvent } from "react";

// =====================================================================
// 1. Plain React first (no TypeScript)
// =====================================================================
// useState is fine for one value. When several updates belong together, it
// helps to keep all the update rules in ONE place. That place is a reducer:
// a plain function that takes the current state and an action (a message that
// says what happened) and returns the NEW state.
//
//   function reducer(state, action) {
//     switch (action.type) {
//       case "increment": return state + 1;
//       case "reset": return 0;
//       default: return state;
//     }
//   }
//
//   const [count, dispatch] = useReducer(reducer, 0);
//   dispatch({ type: "increment" });     // "tell the reducer what happened"
//
// Rules for a reducer:
//   - It is a pure function: the same state and action always give the same result.
//   - It never changes the old state. It returns a new value.
//   - No random numbers, dates or network calls inside it. It runs twice so differnt number, different time and it won't wait for network call.
//   - In development, React runs your reducer TWICE for each dispatch, on
//     purpose. A pure reducer gives the same answer both times, so you never
//     notice. An impure one shows a bug at once. (Try a console.log inside it.)
//
// In plain JS, a typo like { type: "incrment" } silently does nothing.
// TypeScript can reject it at once.

// =====================================================================
// 2. A helper that proves every case is handled
// =====================================================================
// never: nothing is left, so the default branch is safe.("Safe" here means no action can slip through without being handled)
// Not never: something is left, so you missed a case. TypeScript shows an error instead of letting a bug through.

// Imagine that you add a new action, { type: "rename"; id: number; title: string }, but forget to add its case.
// With default: return state;  nothing complains. The "rename" button does nothing, and you spend an hour finding out why.
// With default: return assertNever(action); TypeScript shows an error as soon as you add the new action, on the default line. It tells you which case is missing ("rename" can't be assigned to never), and you fix it before running the app.

function assertNever(value: never): never {
  throw new Error(`Unhandled case: ${JSON.stringify(value)}`);
}

// =====================================================================
// 3. The simplest example: a counter
// =====================================================================
// The action type is a union of objects. `type` tells which one it is, and
// only some actions carry extra data (a discriminated union, like FetchState).

type CounterAction =
  | { type: "increment" }
  | { type: "decrement" }
  | { type: "set"; value: number }
  | { type: "reset" };

function counterReducer(state: number, action: CounterAction): number {
  switch (action.type) {
    case "increment":
      return state + 1;
    case "decrement":
      return state - 1;
    case "reset":
      return 0;
    case "set":
      return action.value; // only here does TypeScript know `value` exists
    default:
      return assertNever(action);
  }
}

const Counter = () => {
  // State and Action types are worked out from counterReducer
  const [count, dispatch] = useReducer(counterReducer, 0);

  return (
    <div>
      <p>Count: {count}</p>
      <button onClick={() => dispatch({ type: "decrement" })}>-1</button>{" "}
      <button onClick={() => dispatch({ type: "increment" })}>+1</button>{" "}
      <button onClick={() => dispatch({ type: "set", value: 10 })}>
        Set to 10
      </button>{" "}
      <button onClick={() => dispatch({ type: "reset" })}>Reset</button>
    </div>
  );
};

// =====================================================================
// 4. A real example: the todo list from your Todo app, as one reducer
// =====================================================================
interface Todo {
  readonly id: number;
  title: string;
  done: boolean;
}

// The state is an object. `nextId` lives in the state, so the reducer never
// needs Math.random or Date.now (that would make it impure).
interface TodoState {
  todos: Todo[];
  nextId: number;
}

type TodoAction =
  | { type: "add"; title: string }
  | { type: "toggle"; id: number }
  | { type: "delete"; id: number }
  | { type: "clearDone" };

const initialTodoState: TodoState = {
  todos: [{ id: 1, title: "Learn useReducer", done: false }],
  nextId: 2,
};

// Compare with the Todo app: addTodo, toggleTodo, deleteTodo and clearDone were
// four functions that each called setTodos. Now all the rules are in one place.
const tododReducer = (state: TodoState, action: TodoAction): TodoState => {
  switch (action.type) {
    case "add":
      return {
        todos: [
          ...state.todos,
          { id: state.nextId, title: action.title, done: false },
        ],
        nextId: state.nextId + 1,
      };
    case "toggle":
      return {
        ...state,
        todos: state.todos.map((t) =>
          t.id === action.id ? { ...t, done: !t.done } : t,
        ),
      };
    case "delete":
      return { ...state, todos: state.todos.filter((t) => t.id !== action.id) };
    case "clearDone":
      return { ...state, todos: state.todos.filter((t) => !t.done) };
    default:
      return assertNever(action);
  }
};

// =====================================================================
// 5. Passing dispatch to a child
// =====================================================================
// Instead of one callback prop for every action, pass `dispatch` itself.
// Its type is Dispatch<TodoAction>: it only accepts valid actions.
interface TodoListProps {
  todos: Todo[];
  dispatch: Dispatch<TodoAction>;
}
function TodoList({ todos, dispatch }: TodoListProps) {
  if (todos.length === 0) return <p>Nothing to do</p>;

  return (
    <ul>
      {todos.map((t) => (
        <li key={t.id}>
          <label>
            <input
              type="checkbox"
              checked={t.done}
              onChange={() => dispatch({ type: "toggle", id: t.id })}
            />{" "}
            <span style={{ textDecoration: t.done ? "line-through" : "none" }}>
              {t.title}
            </span>
          </label>{" "}
          <button
            onClick={() => dispatch({ type: "delete", id: t.id })}
            aria-label={`Delete ${t.title}`}
          >
            Delete
          </button>
        </li>
      ))}
    </ul>
  );
}

function TodoReducerDemo() {
  const [state, dispatch] = useReducer(tododReducer, initialTodoState);
  // The text being typed is not "app data", so plain useState is still the right tool
  const [title, setTitle] = useState("");

  const doneCount = state.todos.filter((t) => t.done).length;

  function handleSubmit(e: SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    const trimmed = title.trim();
    if (trimmed === "") return;
    dispatch({ type: "add", title: trimmed });
    setTitle("");
  }

  return (
    <div>
      <form onSubmit={handleSubmit}>
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="What needs doing?"
        />{" "}
        <button type="submit">Add</button>
      </form>

      <TodoList todos={state.todos} dispatch={dispatch} />

      <p>
        {state.todos.length - doneCount} left, {doneCount} done
      </p>
      {doneCount > 0 && (
        <button onClick={() => dispatch({ type: "clearDone" })}>
          Clear Completed {doneCount}
        </button>
      )}
    </div>
  );
}

// =====================================================================
// 6. The page
// =====================================================================
function Reducer() {
  return (
    <div>
      <h4>Counter</h4>
      <Counter />
      <h4>Todo list</h4>
      <TodoReducerDemo />
    </div>
  );
}

export default Reducer;

// =====================================================================
// 8. Expected output
// =====================================================================
// Counter: "Count: 0". +1 and -1 change it, "Set to 10" jumps to 10, Reset gives 0.
// Todo list: one todo "Learn useReducer" and "1 left, 0 done".
//   Add "Buy milk" and it appears. Tick a checkbox and the title is crossed out.
//   "Clear completed (n)" appears when something is ticked and removes the ticked todos.
//   Delete removes one todo. With no todos you see "Nothing to do".
