export const env = {
  appName: import.meta.env.VITE_APP_NAME || "Hackathon Starter",
  apiBaseUrl: import.meta.env.VITE_API_BASE_URL || "/api",
  isDev: import.meta.env.DEV,
} as const;
