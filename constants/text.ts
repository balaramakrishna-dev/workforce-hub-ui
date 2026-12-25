import { BRAND } from "./brand";

export const TEXT = {
  // App metadata
  APP_TITLE: BRAND.APP_NAME,
  APP_DESCRIPTION: "Project Management Application",

  // Login page
  LOGIN_WELCOME: "Welcome back!",
  LOGIN_SUBTITLE: "Deep breath😮‍💨 let's do this.",
  LOGIN_TAGLINE: "Streamline your workflow, deliver with confidence.",

  // Buttons
  BUTTON_SIGN_IN_MICROSOFT: "Sign in with Microsoft",
  BUTTON_SIGNING_IN: "Signing in...",

  // Alt text
  ALT_LOGO: `${BRAND.SHORT_NAME} Logo`,
  ALT_MICROSOFT: "Microsoft Logo",
} as const;
