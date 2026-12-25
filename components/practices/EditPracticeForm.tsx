"use client";

import { useState, useEffect, useMemo } from "react";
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
import { practiceService } from "@/services/practiceService";
import type { Practice, CreatePracticeFormData, CreatePracticeFormErrors, ApiErrorResponse } from "@/types";
import { AxiosError } from "axios";

interface EditPracticeFormProps {
  readonly isOpen: boolean;
  readonly onClose: () => void;
  readonly onSuccess: () => void;
  readonly practice: Practice | null;
}

interface EditFormData extends CreatePracticeFormData {
  practiceHeadEmail: string;
  practiceUsers: string[];
  is_active: boolean;
}

export default function EditPracticeForm({
  isOpen,
  onClose,
  onSuccess,
  practice,
}: EditPracticeFormProps) {
  const [formData, setFormData] = useState<EditFormData>({
    name: "",
    code: "",
    description: "",
    color: "",
    practiceHeadEmail: "",
    practiceUsers: [],
    is_active: true,
  });
  const [errors, setErrors] = useState<CreatePracticeFormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const toast = useToast();

  // Create a map of email -> display_name for initial practice users
  const initialPracticeUserData = useMemo(() => {
    if (!practice?.practice_users) return new Map<string, string>();

    const map = new Map<string, string>();
    practice.practice_users.forEach((user) => {
      if (user.email) {
        map.set(user.email, user.display_name);
      }
    });
    return map;
  }, [practice?.practice_users]);

  useEffect(() => {
    if (practice) {
      setFormData({
        name: practice.name,
        code: practice.code,
        description: practice.description || "",
        color: practice.color,
        practiceHeadEmail: practice.practice_head?.email || "",
        practiceUsers: practice.practice_users?.map((user) => user.email).filter((email): email is string => !!email) || [],
        is_active: practice.is_active,
      });
    }
  }, [practice]);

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
    setFormData((prev) => ({ ...prev, practiceUsers: emails }));
  };

  const handleStatusChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData((prev) => ({ ...prev, is_active: e.target.checked }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm() || !practice) return;

    setIsSubmitting(true);

    try {
      await practiceService.update(practice.id, {
        name: formData.name.trim(),
        code: formData.code.trim(),
        description: formData.description.trim(),
        color: formData.color,
        is_active: formData.is_active,
        practice_users: formData.practiceUsers.length > 0 ? formData.practiceUsers : undefined,
      });

      // Handle practice head separately
      const headChanged = formData.practiceHeadEmail !== (practice.practice_head?.email || "");
      if (headChanged) {
        if (formData.practiceHeadEmail) {
          await practiceService.assignHead(practice.id, formData.practiceHeadEmail);
        } else if (practice.practice_head) {
          await practiceService.removeHead(practice.id);
        }
      }

      onSuccess();
      onClose();
    } catch (error) {
      const axiosError = error as AxiosError<ApiErrorResponse>;
      const message = axiosError.response?.data?.message || "Failed to update practice. Please try again.";
      toast.error(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleClose = () => {
    setErrors({});
    onClose();
  };

  return (
    <Sheet isOpen={isOpen} onClose={handleClose} width={380}>
      <SheetHeader
        title="Edit Practice"
        onClose={handleClose}
      />

      <form onSubmit={handleSubmit} className="flex flex-col flex-1 min-h-0 overflow-hidden">
        <SheetContent>
          <div className="space-y-4">
            <Input
              id="edit-name"
              name="name"
              label="Practice Name"
              value={formData.name}
              onChange={handleChange}
              placeholder="e.g., Cloud Engineering"
              error={errors.name}
              required
            />

            <Input
              id="edit-code"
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
              id="edit-description"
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
              value={formData.practiceUsers}
              onChange={handlePracticeUsersChange}
              label="Practice Users"
              placeholder="Select practice users..."
              initialUserData={initialPracticeUserData}
              allowedPracticeCode={practice?.code}
            />

            <label className="flex items-center gap-2 text-xs text-gray-600 cursor-pointer">
              <input
                type="checkbox"
                checked={formData.is_active}
                onChange={handleStatusChange}
                className="w-4 h-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
              />
              Active
            </label>
          </div>
        </SheetContent>

        <SheetFooter>
          <Button type="button" variant="secondary" onClick={handleClose}>
            Cancel
          </Button>
          <Button type="submit" isLoading={isSubmitting}>
            {isSubmitting ? "Saving..." : "Save Changes"}
          </Button>
        </SheetFooter>
      </form>
    </Sheet>
  );
}
