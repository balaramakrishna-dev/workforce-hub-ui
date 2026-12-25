export const COLORS = {
  // Primary brand colors
  primary: {
    DEFAULT: "#07439c",
    light: "#1db9ef",
  },

  // Cyan/Light blue variants
  cyan: {
    50: "#d2f1fc",
    100: "#a5e3f9",
    200: "#77d5f5",
    300: "#4ac7f2",
    400: "#1db9ef",
  },

  // Gray variants
  gray: {
    100: "#cccccc",
    200: "#999999",
    300: "#666666",
    400: "#333333",
  },

  // Red variants
  red: {
    500: "#e53e3e",
    400: "#f56565",
    300: "#fc8181",
    200: "#feb2b2",
    100: "#fed7d7",
  },

  // Green variants
  green: {
    500: "#38a169",
    400: "#48bb78",
    300: "#68d391",
    200: "#9ae6b4",
    100: "#c6f6d5",
  },

  // Purple variants
  purple: {
    500: "#805ad5",
    400: "#9f7aea",
    300: "#b794f4",
    200: "#d6bcfa",
    100: "#e9d8fd",
  },

  // Yellow variants
  yellow: {
    500: "#d69e2e",
    400: "#ecc94b",
    300: "#f6e05e",
    200: "#faf089",
    100: "#fefcbf",
  },
} as const;

// Practice default colors for auto-assignment
export const PRACTICE_COLORS = [
  "#07439c", // primary blue
  "#1db9ef", // cyan
  "#38a169", // green
  "#805ad5", // purple
  "#d69e2e", // yellow
  "#e53e3e", // red
  "#4ac7f2", // light cyan
  "#48bb78", // light green
  "#9f7aea", // light purple
  "#ecc94b", // light yellow
] as const;

// Get next practice color based on count (legacy - for backward compatibility)
export const getNextPracticeColor = (count: number): string => {
  return PRACTICE_COLORS[count % PRACTICE_COLORS.length];
};

// Get next available practice color that hasn't been used yet
// If all colors are used, returns the first color (allows duplicates)
export const getNextAvailablePracticeColor = (usedColors: string[]): string => {
  // Normalize used colors to lowercase for comparison, filtering out null/undefined
  const normalizedUsedColors = usedColors
    .filter(c => c != null)
    .map(c => c.toLowerCase());

  // Find the first color that hasn't been used
  const availableColor = PRACTICE_COLORS.find(
    color => !normalizedUsedColors.includes(color.toLowerCase())
  );

  // If all colors are used, return the first color (allow duplicates)
  return availableColor || PRACTICE_COLORS[0];
};

// Avatar background colors for users without profile pictures
export const AVATAR_COLORS = [
  { bg: "bg-blue-100", text: "text-blue-600" },
  { bg: "bg-green-100", text: "text-green-600" },
  { bg: "bg-purple-100", text: "text-purple-600" },
  { bg: "bg-yellow-100", text: "text-yellow-600" },
  { bg: "bg-red-100", text: "text-red-600" },
  { bg: "bg-cyan-100", text: "text-cyan-600" },
  { bg: "bg-pink-100", text: "text-pink-600" },
  { bg: "bg-indigo-100", text: "text-indigo-600" },
  { bg: "bg-orange-100", text: "text-orange-600" },
  { bg: "bg-teal-100", text: "text-teal-600" },
] as const;

// Get avatar color based on string (name or id)
export const getAvatarColor = (str: string) => {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = str.charCodeAt(i) + ((hash << 5) - hash);
  }
  const index = Math.abs(hash) % AVATAR_COLORS.length;
  return AVATAR_COLORS[index];
};

// Get avatar color based on index (for unique colors per page)
export const getAvatarColorByIndex = (index: number) => {
  return AVATAR_COLORS[index % AVATAR_COLORS.length];
};

// Get initials from display name (e.g., "Balarama Krishna Kamma" -> "BK")
export const getInitials = (name: string): string => {
  if (!name) return "U";
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) {
    return parts[0].charAt(0).toUpperCase();
  }
  return (parts[0].charAt(0) + parts[1].charAt(0)).toUpperCase();
};

// Get application color based on string (name or id) for consistent unique colors
export const getApplicationColor = (str: string): string => {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = str.charCodeAt(i) + ((hash << 5) - hash);
  }
  const index = Math.abs(hash) % PRACTICE_COLORS.length;
  return PRACTICE_COLORS[index];
};

// Get application color by index (for unique colors in lists)
export const getApplicationColorByIndex = (index: number): string => {
  return PRACTICE_COLORS[index % PRACTICE_COLORS.length];
};
