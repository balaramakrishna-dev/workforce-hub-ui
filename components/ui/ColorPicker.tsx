"use client";

import { cn } from "@/lib/utils";

interface ColorPickerProps {
  readonly label?: string;
  readonly value: string;
  readonly onChange: (value: string) => void;
  readonly error?: string;
  readonly required?: boolean;
  readonly id?: string;
}

export default function ColorPicker(props: ColorPickerProps) {
  const { label, value, onChange, error, required, id } = props;
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    onChange(e.target.value.toUpperCase());
  };

  return (
    <div>
      {label && (
        <label
          htmlFor={id}
          className="block text-sm font-medium text-gray-700 mb-1.5"
        >
          {label}
          {required && <span className="text-red-500 ml-0.5">*</span>}
        </label>
      )}
      <div className="flex items-center gap-3">
        <input
          type="color"
          id={id}
          value={value}
          onChange={handleChange}
          className="w-12 h-10 p-1 border border-gray-300 rounded-lg cursor-pointer"
        />
        <input
          type="text"
          value={value}
          onChange={handleChange}
          placeholder="#3B82F6"
          className={cn(
            "flex-1 px-3 py-2 text-sm border rounded-lg outline-none transition-colors uppercase",
            error
              ? "border-red-500 focus:border-red-500"
              : "border-gray-300 focus:border-blue-500"
          )}
        />
      </div>
      {error && <p className="mt-1 text-xs text-red-500">{error}</p>}
    </div>
  );
}
