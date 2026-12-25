"use client";

import Image from "next/image";
import { IMAGES, TEXT } from "@/constants";
import type { MicrosoftLoginButtonProps } from "@/types";

const MicrosoftLoginButton = ({
  onClick,
  loading = false,
  disabled = false,
}: MicrosoftLoginButtonProps) => {
  return (
    <button
      onClick={onClick}
      disabled={disabled || loading}
      className="flex items-center justify-center gap-3 w-full px-4 py-3 rounded-lg border border-gray-300 bg-white hover:bg-gray-200 transition-colors disabled:opacity-50 hover:cursor-pointer"
    >
      <Image
        src={IMAGES.MICROSOFT_ICON}
        alt={TEXT.ALT_MICROSOFT}
        width={20}
        height={20}
        className="object-contain"
      />
      <span className="font-medium text-gray-700">
        {loading ? TEXT.BUTTON_SIGNING_IN : TEXT.BUTTON_SIGN_IN_MICROSOFT}
      </span>
    </button>
  );
};

export default MicrosoftLoginButton;
