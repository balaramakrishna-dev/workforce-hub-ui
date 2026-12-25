/**
 * Demo mode serves the whole UI from in-memory sample data, with no backend
 * and no sign-in. It is ON by default; set NEXT_PUBLIC_DEMO_MODE=false to talk
 * to a real API through Microsoft sign-in.
 */
export const DEMO_MODE = process.env.NEXT_PUBLIC_DEMO_MODE !== "false";

export const DEMO_ACCESS_TOKEN = "demo-access-token";
export const DEMO_REFRESH_TOKEN = "demo-refresh-token";
