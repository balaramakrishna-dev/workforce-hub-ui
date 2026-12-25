"use client";

import { useState } from "react";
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
import { clientService } from "@/services/clientService";
import type { ClientFormData, ClientFormErrors, ApiErrorResponse } from "@/types";
import { AxiosError } from "axios";

interface CreateClientFormProps {
  readonly isOpen: boolean;
  readonly onClose: () => void;
  readonly onSuccess: () => void;
}

const initialFormData: ClientFormData = {
  name: "",
  location: "",
  description: "",
};

export default function CreateClientForm({
  isOpen,
  onClose,
  onSuccess,
}: CreateClientFormProps) {
  const [formData, setFormData] = useState<ClientFormData>(initialFormData);
  const [errors, setErrors] = useState<ClientFormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const toast = useToast();

  const validateForm = (): boolean => {
    const newErrors: ClientFormErrors = {};

    if (!formData.name.trim()) {
      newErrors.name = "Client name is required";
    } else if (formData.name.length < 2) {
      newErrors.name = "Name must be at least 2 characters";
    } else if (formData.name.length > 100) {
      newErrors.name = "Name must be less than 100 characters";
    }

    if (!formData.location.trim()) {
      newErrors.location = "Location is required";
    } else if (formData.location.length > 200) {
      newErrors.location = "Location must be less than 200 characters";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));

    if (errors[name as keyof ClientFormErrors]) {
      setErrors((prev) => ({ ...prev, [name]: undefined }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) return;

    setIsSubmitting(true);

    try {
      await clientService.create({
        name: formData.name.trim(),
        location: formData.location.trim(),
        description: formData.description.trim(),
      });

      toast.success("Client created successfully");
      setFormData(initialFormData);
      setErrors({});
      onSuccess();
      onClose();
    } catch (error) {
      const axiosError = error as AxiosError<ApiErrorResponse>;
      const message = axiosError.response?.data?.message || "Failed to create client. Please try again.";
      toast.error(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleClose = () => {
    setFormData(initialFormData);
    setErrors({});
    onClose();
  };

  return (
    <Sheet isOpen={isOpen} onClose={handleClose} width={380}>
      <SheetHeader
        title="Create New Client"
        onClose={handleClose}
      />

      <form onSubmit={handleSubmit} className="flex flex-col flex-1 min-h-0 overflow-hidden">
        <SheetContent>
          <div className="space-y-4">
            <Input
              id="name"
              name="name"
              label="Client Name"
              value={formData.name}
              onChange={handleChange}
              placeholder="e.g., Acme Corporation"
              error={errors.name}
              required
            />

            <Input
              id="location"
              name="location"
              label="Location"
              value={formData.location}
              onChange={handleChange}
              placeholder="e.g., New York, USA"
              error={errors.location}
              required
            />

            <Textarea
              id="description"
              name="description"
              label="Description"
              value={formData.description}
              onChange={handleChange}
              placeholder="Brief description of the client..."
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
            {isSubmitting ? "Creating..." : "Create Client"}
          </Button>
        </SheetFooter>
      </form>
    </Sheet>
  );
}
