export interface MicrosoftLoginButtonProps {
  onClick?: () => void;
  loading?: boolean;
  disabled?: boolean;
}

export interface CopyrightProps {
  companyName?: string;
  className?: string;
}

export * from "./api.types";
export * from "./auth.types";
export * from "./navigation.types";
export * from "./practice.types";
export * from "./client.types";
export * from "./application.types";
export * from "./applicationRole.types";
export * from "./applicationUser.types";
export * from "./project.types";
export * from "./resourceTracking.types";
