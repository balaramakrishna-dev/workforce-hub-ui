import { BRAND } from "./brand";

export const PROJECT_CODE_PREFIX = BRAND.PROJECT_CODE_PREFIX;

export const MEMBER_BILLING_TYPE_CONFIG: Record<string, { label: string; color: string }> = {
  billable: { label: "Billable", color: "bg-green-50 text-green-700" },
  buffer: { label: "Buffer", color: "bg-amber-50 text-amber-700" },
  contract_buffer: { label: "Contract Buffer", color: "bg-purple-50 text-purple-700" },
};

export const MEMBER_ALLOCATION_TYPE_OPTIONS = [
  { value: "billable", label: "Billable" },
  { value: "buffer", label: "Buffer" },
  { value: "contract_buffer", label: "Contract Buffer" },
];

export const PROJECT_MEMBER_ROLE_OPTIONS = [
  { value: "project_lead", label: "Project Lead" },
  { value: "project_member", label: "Project Member" },
];

export const PROJECT_MEMBER_ROLE_CONFIG: Record<string, string> = {
  project_lead: "Project Lead",
  project_manager: "Project Manager",
  project_member: "Project Member",
  delivery_manager: "Delivery Manager",
  technical_manager: "Technical Manager",
};

// Generate project code from project name
// e.g., "Website Redesign" → "NWTWE001" (with prefix "NWT") (first 2 chars only)
export const generateProjectCode = (
  projectName: string,
  existingCodes: string[]
): string => {
  // Get first 2 characters of the project name (uppercase)
  const nameChars = projectName.trim().replace(/\s+/g, "").substring(0, 2).toUpperCase();

  const baseCode = `${PROJECT_CODE_PREFIX}${nameChars}`;

  // Find existing codes with the same base
  const matchingCodes = existingCodes
    .filter((code) => code.startsWith(baseCode))
    .map((code) => {
      const numPart = code.replace(baseCode, "");
      return parseInt(numPart, 10);
    })
    .filter((num) => !isNaN(num));

  const maxNumber = matchingCodes.length > 0 ? Math.max(...matchingCodes) : 0;
  const nextNumber = maxNumber + 1;

  return `${baseCode}${nextNumber.toString().padStart(3, "0")}`;
};
