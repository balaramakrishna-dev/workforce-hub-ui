export const UI_DEFAULTS = {
  COLOR: "#07439c",
} as const;

export const LAYOUT = {
  SIDEBAR_WIDTH: "w-56 2xl:w-64",
  SIDEBAR_MARGIN: "ml-56 2xl:ml-64",
} as const;

export const VALIDATION = {
  PRACTICE: {
    NAME: { MIN: 3, MAX: 100 },
    CODE: { MIN: 2, MAX: 50 },
  },
  SEARCH: {
    MIN_LENGTH: 3,
    DEBOUNCE_MS: 500,
  },
} as const;
