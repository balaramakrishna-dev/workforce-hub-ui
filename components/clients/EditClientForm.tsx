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
import { clientService } from "@/services/clientService";
import type { Client, ClientFormErrors, ApiErrorResponse } from "@/types";
import { AxiosError } from "axios";

interface EditClientFormProps {
  readonly isOpen: boolean;
  readonly onClose: () => void;
  readonly onSuccess: () => void;
  readonly client: Client | null;
}

interface EditFormData {
  name: string;
  location: string;
  description: string;
  is_active: boolean;
}

export default function EditClientForm({
  isOpen,
  onClose,
  onSuccess,
  client,
}: EditClientFormProps) {
  const [formData, setFormData] = useState<EditFormData>({
    name: "",
    location: "",
    description: "",
    is_active: true,
  });
  const [errors, setErrors] = useState<ClientFormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const toast = useToast();

  useEffect(() => {
    if (client) {
      setFormData({
        name: client.name,
        location: client.location,
        description: client.description || "",
        is_active: client.is_active,
      });
    }
  }, [client]);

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

  const handleStatusChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData((prev) => ({ ...prev, is_active: e.target.checked }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm() || !client) return;

    setIsSubmitting(true);

    try {
      await clientService.update(client.id, {
        name: formData.name.trim(),
        location: formData.location.trim(),
        description: formData.description.trim(),
        is_active: formData.is_active,
      });

      toast.success("Client updated successfully");
      onSuccess();
      onClose();
    } catch (error) {
      const axiosError = error as AxiosError<ApiErrorResponse>;
      const message = axiosError.response?.data?.message || "Failed to update client. Please try again.";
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
        title="Edit Client"
        onClose={handleClose}
      />

      <form onSubmit={handleSubmit} className="flex flex-col flex-1 min-h-0 overflow-hidden">
        <SheetContent>
          <div className="space-y-4">
            <Input
              id="edit-name"
              name="name"
              label="Client Name"
              value={formData.name}
              onChange={handleChange}
              placeholder="e.g., Acme Corporation"
              error={errors.name}
              required
            />

            <Input
              id="edit-location"
              name="location"
              label="Location"
              value={formData.location}
              onChange={handleChange}
              placeholder="e.g., New York, USA"
              error={errors.location}
              required
            />

            <Textarea
              id="edit-description"
              name="description"
              label="Description"
              value={formData.description}
              onChange={handleChange}
              placeholder="Brief description of the client..."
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
