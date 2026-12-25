"use client";

import { useState, useEffect, useRef } from "react";
import { Plus } from "lucide-react";
import {
  Button,
  CreatePracticeForm,
  EditPracticeForm,
  PracticeList,
  ConfirmDialog,
} from "@/components";
import { useToast } from "@/components/ui/Toast";
import { practiceService } from "@/services/practiceService";
import type { Practice, ApiErrorResponse } from "@/types";
import { AxiosError } from "axios";

export default function PracticesPage() {
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [selectedPractice, setSelectedPractice] = useState<Practice | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [practices, setPractices] = useState<Practice[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const toast = useToast();
  const hasFetched = useRef(false);

  const fetchPractices = async () => {
    setIsLoading(true);
    try {
      const data = await practiceService.getAll();
      setPractices(data);
    } catch (error) {
      const axiosError = error as AxiosError<ApiErrorResponse>;
      const message = axiosError.response?.data?.message || "Failed to fetch practices";
      toast.error(message);
      setPractices([]);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (hasFetched.current) return;
    hasFetched.current = true;
    fetchPractices();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleCreateSuccess = () => {
    toast.success("Practice created successfully");
    fetchPractices();
  };

  const handleEditSuccess = () => {
    toast.success("Practice updated successfully");
    fetchPractices();
  };

  const handleEdit = (practice: Practice) => {
    setSelectedPractice(practice);
    setIsEditOpen(true);
  };

  const handleDeleteClick = (practice: Practice) => {
    setSelectedPractice(practice);
    setIsDeleteOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (!selectedPractice) return;

    setIsDeleting(true);
    try {
      await practiceService.delete(selectedPractice.id);
      toast.success("Practice deleted successfully");
      setIsDeleteOpen(false);
      setSelectedPractice(null);
      fetchPractices();
    } catch (error) {
      const axiosError = error as AxiosError<ApiErrorResponse>;
      const message = axiosError.response?.data?.message || "Failed to delete practice";
      toast.error(message);
    } finally {
      setIsDeleting(false);
    }
  };

  const handleDeleteCancel = () => {
    setIsDeleteOpen(false);
    setSelectedPractice(null);
  };

  return (
    <div>
      <div className="flex justify-end mb-4">
        <Button
          onClick={() => setIsCreateOpen(true)}
          leftIcon={<Plus className="h-3 w-3" />}
        >
          Create Practice
        </Button>
      </div>

      <PracticeList
        practices={practices}
        isLoading={isLoading}
        onEdit={handleEdit}
        onDelete={handleDeleteClick}
      />

      <CreatePracticeForm
        isOpen={isCreateOpen}
        onClose={() => setIsCreateOpen(false)}
        onSuccess={handleCreateSuccess}
        usedColors={practices.map(p => p.color)}
      />

      <EditPracticeForm
        isOpen={isEditOpen}
        onClose={() => {
          setIsEditOpen(false);
          setSelectedPractice(null);
        }}
        onSuccess={handleEditSuccess}
        practice={selectedPractice}
      />

      <ConfirmDialog
        isOpen={isDeleteOpen}
        onClose={handleDeleteCancel}
        onConfirm={handleDeleteConfirm}
        title="Delete Practice"
        message={`Are you sure you want to delete "${selectedPractice?.name}"? This action cannot be undone.`}
        confirmText="Delete"
        cancelText="Cancel"
        variant="danger"
        isLoading={isDeleting}
      />
    </div>
  );
}
