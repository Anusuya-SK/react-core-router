// Shown by the "*" route in router.tsx when no other route matches the URL.

import { Link } from "react-router";

function NotFound() {
  return (
    <div>
      <h2>Page not found</h2>
      <p>No route matches this address.</p>
      <Link to="/hooks">Go to Part 1</Link>
    </div>
  );
}

export default NotFound;
