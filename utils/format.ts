/**
 * Formats a role string by replacing underscores with spaces and capitalizing each word.
 * @example formatRole("super_admin") => "Super Admin"
 */
export const formatRole = (role: string): string => {
  return role.replace(/_/g, " ").replace(/\b\w/g, (l) => l.toUpperCase());
};
