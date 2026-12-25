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
} from "@/components";
import { useToast } from "@/components/ui/Toast";
import { applicationService } from "@/services/applicationService";
import type { Application, CreateApplicationFormErrors, ApiErrorResponse } from "@/types";
import { AxiosError } from "axios";

interface EditApplicationFormProps {
  readonly isOpen: boolean;
  readonly onClose: () => void;
  readonly onSuccess: () => void;
  readonly application: Application | null;
}

interface EditFormData {
  name: string;
  code: string;
  sub_heading: string;
  description: string;
  base_url: string;
  is_active: boolean;
}

export default function EditApplicationForm({
  isOpen,
  onClose,
  onSuccess,
  application,
}: EditApplicationFormProps) {
  const [formData, setFormData] = useState<EditFormData>({
    name: "",
    code: "",
    sub_heading: "",
    description: "",
    base_url: "",
    is_active: true,
  });
  const [errors, setErrors] = useState<CreateApplicationFormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const toast = useToast();

  useEffect(() => {
    if (application) {
      setFormData({
        name: application.name,
        code: application.code,
        sub_heading: application.sub_heading || "",
        description: application.description || "",
        base_url: application.base_url,
        is_active: application.is_active,
      });
    }
  }, [application]);

  const validateForm = (): boolean => {
    const newErrors: CreateApplicationFormErrors = {};

    if (!formData.name.trim()) {
      newErrors.name = "Application name is required";
    } else if (formData.name.length < 3) {
      newErrors.name = "Name must be at least 3 characters";
    } else if (formData.name.length > 100) {
      newErrors.name = "Name must be less than 100 characters";
    }

    if (!formData.code.trim()) {
      newErrors.code = "Application code is required";
    } else if (formData.code.length < 2) {
      newErrors.code = "Code must be at least 2 characters";
    } else if (formData.code.length > 50) {
      newErrors.code = "Code must be less than 50 characters";
    }

    if (!formData.sub_heading.trim()) {
      newErrors.sub_heading = "Sub heading is required";
    } else if (formData.sub_heading.length > 250) {
      newErrors.sub_heading = "Sub heading must be less than 250 characters";
    }

    if (formData.description && formData.description.length > 500) {
      newErrors.description = "Description must be less than 500 characters";
    }

    if (!formData.base_url.trim()) {
      newErrors.base_url = "Base URL is required";
    } else {
      try {
        new URL(formData.base_url);
      } catch {
        newErrors.base_url = "Please enter a valid URL";
      }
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

    if (errors[name as keyof CreateApplicationFormErrors]) {
      setErrors((prev) => ({ ...prev, [name]: undefined }));
    }
  };

  const handleStatusChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData((prev) => ({ ...prev, is_active: e.target.checked }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm() || !application) return;

    setIsSubmitting(true);

    try {
      await applicationService.update(application.id, {
        name: formData.name.trim(),
        code: formData.code.trim(),
        sub_heading: formData.sub_heading.trim(),
        description: formData.description.trim() || undefined,
        base_url: formData.base_url.trim(),
        color: application.color,
        is_active: formData.is_active,
      });

      toast.success("Application updated successfully!");
      onSuccess();
      onClose();
    } catch (error) {
      const axiosError = error as AxiosError<ApiErrorResponse>;
      const message = axiosError.response?.data?.message || "Failed to update application. Please try again.";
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
        title="Edit Application"
        onClose={handleClose}
      />

      <form onSubmit={handleSubmit} className="flex flex-col flex-1 min-h-0 overflow-hidden">
        <SheetContent>
          <div className="space-y-4">
            <Input
              id="edit-name"
              name="name"
              label="Application Name"
              value={formData.name}
              onChange={handleChange}
              placeholder="e.g., Project Management System"
              error={errors.name}
              required
            />

            <Input
              id="edit-code"
              name="code"
              label="Application Code"
              value={formData.code}
              onChange={handleChange}
              placeholder="e.g., PMS"
              error={errors.code}
              className="uppercase"
              required
            />

            <Input
              id="edit-sub_heading"
              name="sub_heading"
              label="Sub Heading"
              value={formData.sub_heading}
              onChange={handleChange}
              placeholder="e.g., Manage your projects efficiently"
              error={errors.sub_heading}
              maxLength={250}
              required
            />

            <Input
              id="edit-base_url"
              name="base_url"
              label="Base URL"
              value={formData.base_url}
              onChange={handleChange}
              placeholder="https://example.com"
              error={errors.base_url}
              required
            />

            <Textarea
              id="edit-description"
              name="description"
              label="Description"
              value={formData.description}
              onChange={handleChange}
              placeholder="Brief description of the application..."
              rows={3}
              optional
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
