const configuredApiUrl = import.meta.env.VITE_API_URL?.trim();

// Prevent production builds from silently using localhost.
if (import.meta.env.PROD && !configuredApiUrl) {
  throw new Error(
    "VITE_API_URL is missing. Set it to your deployed backend URL, including /api."
  );
}

export const API_URL = (
  configuredApiUrl || "http://localhost:5000/api"
).replace(/\/+$/, "");
