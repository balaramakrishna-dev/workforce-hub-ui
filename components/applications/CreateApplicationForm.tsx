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
import { getNextAvailablePracticeColor } from "@/constants";
import { applicationService } from "@/services/applicationService";
import type { CreateApplicationFormData, CreateApplicationFormErrors, ApiErrorResponse, ApplicationWithApiKey } from "@/types";
import { AxiosError } from "axios";

interface CreateApplicationFormProps {
  readonly isOpen: boolean;
  readonly onClose: () => void;
  readonly onSuccess: (createdApp: ApplicationWithApiKey) => void;
  readonly usedColors?: string[];
}

export default function CreateApplicationForm({
  isOpen,
  onClose,
  onSuccess,
  usedColors = [],
}: CreateApplicationFormProps) {
  const [formData, setFormData] = useState<CreateApplicationFormData>({
    name: "",
    code: "",
    sub_heading: "",
    description: "",
    base_url: "",
    color: getNextAvailablePracticeColor(usedColors),
  });
  const [errors, setErrors] = useState<CreateApplicationFormErrors>({});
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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) return;

    setIsSubmitting(true);

    try {
      const createdApp = await applicationService.create({
        name: formData.name.trim(),
        code: formData.code.trim(),
        sub_heading: formData.sub_heading.trim(),
        description: formData.description.trim() || undefined,
        base_url: formData.base_url.trim(),
        color: formData.color,
      });

      toast.success("Application created successfully!");
      handleClose();
      onSuccess(createdApp);
    } catch (error) {
      const axiosError = error as AxiosError<ApiErrorResponse>;
      const message = axiosError.response?.data?.message || "Failed to create application. Please try again.";
      toast.error(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleClose = () => {
    setFormData({
      name: "",
      code: "",
      sub_heading: "",
      description: "",
      base_url: "",
      color: getNextAvailablePracticeColor(usedColors),
    });
    setErrors({});
    onClose();
  };

  return (
    <Sheet isOpen={isOpen} onClose={handleClose} width={380}>
      <SheetHeader
        title="Create New Application"
        onClose={handleClose}
      />

      <form onSubmit={handleSubmit} className="flex flex-col flex-1 min-h-0 overflow-hidden">
        <SheetContent>
          <div className="space-y-4">
            <Input
              id="name"
              name="name"
              label="Application Name"
              value={formData.name}
              onChange={handleChange}
              placeholder="e.g., Project Management System"
              error={errors.name}
              required
            />

            <Input
              id="code"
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
              id="sub_heading"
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
              id="base_url"
              name="base_url"
              label="Base URL"
              value={formData.base_url}
              onChange={handleChange}
              placeholder="https://example.com"
              error={errors.base_url}
              required
            />

            <Textarea
              id="description"
              name="description"
              label="Description"
              value={formData.description}
              onChange={handleChange}
              placeholder="Brief description of the application..."
              rows={3}
              optional
            />
          </div>
        </SheetContent>

        <SheetFooter>
          <Button type="button" variant="secondary" onClick={handleClose}>
            Cancel
          </Button>
          <Button type="submit" isLoading={isSubmitting}>
            {isSubmitting ? "Creating..." : "Create Application"}
          </Button>
        </SheetFooter>
      </form>
    </Sheet>
  );
}
