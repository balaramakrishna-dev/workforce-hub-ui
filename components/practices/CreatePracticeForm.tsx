"use client";

import { useState, useEffect } from "react";
import {
  Sheet,
  SheetHeader,
  SheetContent,
  SheetFooter,
  Input,
  Textarea,
  Button,
  SearchableUserSelect,
  MultiSelectUserDropdown,
} from "@/components";
import { useToast } from "@/components/ui/Toast";
import { getNextAvailablePracticeColor } from "@/constants";
import { practiceService } from "@/services/practiceService";
import type { CreatePracticeFormData, CreatePracticeFormErrors, ApiErrorResponse } from "@/types";
import { AxiosError } from "axios";

interface CreatePracticeFormProps {
  readonly isOpen: boolean;
  readonly onClose: () => void;
  readonly onSuccess: () => void;
  readonly usedColors?: string[];
}

export default function CreatePracticeForm({
  isOpen,
  onClose,
  onSuccess,
  usedColors = [],
}: CreatePracticeFormProps) {
  const [formData, setFormData] = useState<CreatePracticeFormData>({
    name: "",
    code: "",
    description: "",
    color: getNextAvailablePracticeColor(usedColors),
    practiceHeadEmail: "",
  });
  const [practiceUsers, setPracticeUsers] = useState<string[]>([]);
  const [errors, setErrors] = useState<CreatePracticeFormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const toast = useToast();

  // Update color when usedColors changes
  useEffect(() => {
    setFormData((prev) => ({
      ...prev,
      color: getNextAvailablePracticeColor(usedColors),
    }));
  }, [usedColors]);

  const validateForm = (): boolean => {
    const newErrors: CreatePracticeFormErrors = {};

    if (!formData.name.trim()) {
      newErrors.name = "Practice name is required";
    } else if (formData.name.length < 3) {
      newErrors.name = "Name must be at least 3 characters";
    } else if (formData.name.length > 100) {
      newErrors.name = "Name must be less than 100 characters";
    }

    if (!formData.code.trim()) {
      newErrors.code = "Practice code is required";
    } else if (formData.code.length < 2) {
      newErrors.code = "Code must be at least 2 characters";
    } else if (formData.code.length > 50) {
      newErrors.code = "Code must be less than 50 characters";
    }

    if (!formData.practiceHeadEmail.trim()) {
      newErrors.practiceHeadEmail = "Practice head is required";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;

    if (name === "code") {
      setFormData((prev) => ({ ...prev, [name]: value.toUpperCase() }));
    } else {
      setFormData((prev) => ({ ...prev, [name]: value }));
    }

    if (errors[name as keyof CreatePracticeFormErrors]) {
      setErrors((prev) => ({ ...prev, [name]: undefined }));
    }
  };

  const handlePracticeHeadChange = (email: string) => {
    setFormData((prev) => ({ ...prev, practiceHeadEmail: email }));
    if (errors.practiceHeadEmail) {
      setErrors((prev) => ({ ...prev, practiceHeadEmail: undefined }));
    }
  };

  const handlePracticeUsersChange = (emails: string[]) => {
    setPracticeUsers(emails);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) return;

    setIsSubmitting(true);

    try {
      await practiceService.create({
        name: formData.name.trim(),
        code: formData.code.trim(),
        description: formData.description.trim() || undefined,
        color: formData.color,
        practice_head_email: formData.practiceHeadEmail,
        practice_users: practiceUsers.length > 0 ? practiceUsers : undefined,
      });

      setFormData({
        name: "",
        code: "",
        description: "",
        color: getNextAvailablePracticeColor([...usedColors, formData.color]),
        practiceHeadEmail: "",
      });
      setPracticeUsers([]);
      setErrors({});
      onSuccess();
      onClose();
    } catch (error) {
      const axiosError = error as AxiosError<ApiErrorResponse>;
      const message = axiosError.response?.data?.message || "Failed to create practice. Please try again.";
      toast.error(message);
      setFormData({
        name: "",
        code: "",
        description: "",
        color: getNextAvailablePracticeColor(usedColors),
        practiceHeadEmail: "",
      });
      setPracticeUsers([]);
      setErrors({});
      onClose();
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleClose = () => {
    setFormData({
      name: "",
      code: "",
      description: "",
      color: getNextAvailablePracticeColor(usedColors),
      practiceHeadEmail: "",
    });
    setPracticeUsers([]);
    setErrors({});
    onClose();
  };

  return (
    <Sheet isOpen={isOpen} onClose={handleClose} width={380}>
      <SheetHeader
        title="Create New Practice"
        onClose={handleClose}
      />

      <form onSubmit={handleSubmit} className="flex flex-col flex-1 min-h-0 overflow-hidden">
        <SheetContent>
          <div className="space-y-4">
            <Input
              id="name"
              name="name"
              label="Practice Name"
              value={formData.name}
              onChange={handleChange}
              placeholder="e.g., Cloud Engineering"
              error={errors.name}
              required
            />

            <Input
              id="code"
              name="code"
              label="Practice Code"
              value={formData.code}
              onChange={handleChange}
              placeholder="e.g., CE"
              error={errors.code}
              className="uppercase"
              required
            />

            <Textarea
              id="description"
              name="description"
              label="Description"
              value={formData.description}
              onChange={handleChange}
              placeholder="Brief description of the practice..."
              rows={3}
              optional
            />

            <SearchableUserSelect
              value={formData.practiceHeadEmail}
              onChange={handlePracticeHeadChange}
              label="Practice Head"
              placeholder="Search and select practice head..."
              error={errors.practiceHeadEmail}
            />

            <MultiSelectUserDropdown
              value={practiceUsers}
              onChange={handlePracticeUsersChange}
              label="Practice Users"
              placeholder="Select practice users..."
            />
          </div>
        </SheetContent>

        <SheetFooter>
          <Button type="button" variant="secondary" onClick={handleClose}>
            Cancel
          </Button>
          <Button type="submit" isLoading={isSubmitting}>
            {isSubmitting ? "Creating..." : "Create Practice"}
          </Button>
        </SheetFooter>
      </form>
    </Sheet>
  );
}
