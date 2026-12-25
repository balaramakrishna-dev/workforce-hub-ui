import type { CopyrightProps } from "@/types";
import { BRAND } from "@/constants/brand";

const Copyright = ({
  companyName = BRAND.COMPANY_NAME,
  className = "",
}: CopyrightProps) => {
  const currentYear = new Date().getFullYear();

  return (
    <p className={`text-xs text-gray-500 ${className}`}>
      © {currentYear} {companyName}. All rights reserved.
    </p>
  );
};

export default Copyright;
