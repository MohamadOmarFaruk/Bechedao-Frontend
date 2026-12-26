// Server-safe API base URL. Keep this module free of "use client" so server
// components can use it for data fetching.
// Trim stray whitespace (for example a newline added by env tooling) and remove
// trailing slashes so request paths never start with "//".
const configured = (process.env.NEXT_PUBLIC_APP_API_URL || "").trim();
export const API_URL = (configured || "http://localhost:5000").replace(/\/+$/, "");
