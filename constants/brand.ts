/**
 * Central branding configuration.
 *
 * Every user-facing company/product name, logo and project-code prefix is read
 * from here. Defaults are neutral placeholders; a deployment can supply its own
 * branding through NEXT_PUBLIC_* environment variables at build time without
 * changing source code.
 */
export const BRAND = {
  COMPANY_NAME: process.env.NEXT_PUBLIC_COMPANY_NAME || "Northwind Technologies",
  APP_NAME: process.env.NEXT_PUBLIC_APP_NAME || "Northwind Project Management",
  SHORT_NAME: process.env.NEXT_PUBLIC_BRAND_SHORT_NAME || "Northwind",
  PROJECT_CODE_PREFIX: process.env.NEXT_PUBLIC_PROJECT_CODE_PREFIX || "NWT",
  LOGO_MINI: process.env.NEXT_PUBLIC_LOGO_MINI || "/images/logo-mini.svg",
  LOGO_FULL: process.env.NEXT_PUBLIC_LOGO_FULL || "/images/logo-full.svg",
} as const;
