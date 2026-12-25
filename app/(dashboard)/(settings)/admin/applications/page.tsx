"use client";

import { useState, useEffect, useRef } from "react";
import { Plus, Copy, Check } from "lucide-react";
import { Button, ConfirmDialog } from "@/components";
import { useToast } from "@/components/ui/Toast";
import { applicationService } from "@/services/applicationService";
import ApplicationList from "@/components/applications/ApplicationList";
import CreateApplicationForm from "@/components/applications/CreateApplicationForm";
import EditApplicationForm from "@/components/applications/EditApplicationForm";
import type { ApplicationListItem, Application, ApplicationWithApiKey, ApiErrorResponse } from "@/types";
import { AxiosError } from "axios";

export default function ApplicationsPage() {
  const [applications, setApplications] = useState<ApplicationListItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isCreateFormOpen, setIsCreateFormOpen] = useState(false);
  const [isEditFormOpen, setIsEditFormOpen] = useState(false);
  const [selectedApplication, setSelectedApplication] = useState<Application | null>(null);
  const [applicationToDelete, setApplicationToDelete] = useState<ApplicationListItem | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [regeneratedApiKey, setRegeneratedApiKey] = useState<{ appName: string; key: string } | null>(null);
  const [copiedKey, setCopiedKey] = useState(false);
  const toast = useToast();
  const hasFetched = useRef(false);

  const fetchApplications = async () => {
    try {
      setIsLoading(true);
      const data = await applicationService.getAll();
      setApplications(data);
    } catch (error) {
      const axiosError = error as AxiosError<ApiErrorResponse>;
      const message = axiosError.response?.data?.message || "Failed to load applications";
      toast.error(message);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (hasFetched.current) return;
    hasFetched.current = true;
    fetchApplications();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleCreateSuccess = async (createdApp: ApplicationWithApiKey) => {
    setRegeneratedApiKey({
      appName: createdApp.name,
      key: createdApp.api_key,
    });
    fetchApplications();
  };

  const handleEdit = async (application: ApplicationListItem) => {
    try {
      const fullApplication = await applicationService.getById(application.id);
      setSelectedApplication(fullApplication);
      setIsEditFormOpen(true);
    } catch (error) {
      const axiosError = error as AxiosError<ApiErrorResponse>;
      const message = axiosError.response?.data?.message || "Failed to load application details";
      toast.error(message);
    }
  };

  const handleEditSuccess = () => {
    fetchApplications();
  };

  const handleDelete = async () => {
    if (!applicationToDelete) return;

    setIsDeleting(true);
    try {
      await applicationService.delete(applicationToDelete.id);
      toast.success("Application deleted successfully!");
      setApplicationToDelete(null);
      fetchApplications();
    } catch (error) {
      const axiosError = error as AxiosError<ApiErrorResponse>;
      const message = axiosError.response?.data?.message || "Failed to delete application";
      toast.error(message);
    } finally {
      setIsDeleting(false);
    }
  };

  const handleRegenerateKey = async (application: ApplicationListItem) => {
    try {
      const result: ApplicationWithApiKey = await applicationService.regenerateApiKey(application.id);
      setRegeneratedApiKey({
        appName: result.name,
        key: result.api_key,
      });
      toast.success("API key regenerated successfully!");
      fetchApplications();
    } catch (error) {
      const axiosError = error as AxiosError<ApiErrorResponse>;
      const message = axiosError.response?.data?.message || "Failed to regenerate API key";
      toast.error(message);
    }
  };

  const handleCopyApiKey = () => {
    if (regeneratedApiKey) {
      navigator.clipboard.writeText(regeneratedApiKey.key);
      setCopiedKey(true);
      setTimeout(() => setCopiedKey(false), 2000);
      toast.success("API key copied to clipboard!");
    }
  };

  const handleCloseApiKeyDialog = () => {
    setRegeneratedApiKey(null);
    setCopiedKey(false);
  };

  return (
    <div className="p-6">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-responsive-lg font-semibold text-gray-900">Applications</h1>
          <p className="text-responsive-xs text-gray-500 mt-1">
            Manage applications and API keys
          </p>
        </div>
        <Button onClick={() => setIsCreateFormOpen(true)}>
          <Plus className="w-4 h-4 mr-2" />
          Add Application
        </Button>
      </div>

      <ApplicationList
        applications={applications}
        isLoading={isLoading}
        onEdit={handleEdit}
        onDelete={setApplicationToDelete}
        onRegenerateKey={handleRegenerateKey}
      />

      <CreateApplicationForm
        isOpen={isCreateFormOpen}
        onClose={() => setIsCreateFormOpen(false)}
        onSuccess={handleCreateSuccess}
        usedColors={applications.map((app) => app.color)}
      />

      <EditApplicationForm
        isOpen={isEditFormOpen}
        onClose={() => {
          setIsEditFormOpen(false);
          setSelectedApplication(null);
        }}
        onSuccess={handleEditSuccess}
        application={selectedApplication}
      />

      <ConfirmDialog
        isOpen={!!applicationToDelete}
        onClose={() => setApplicationToDelete(null)}
        onConfirm={handleDelete}
        title="Delete Application"
        message={`Are you sure you want to delete "${applicationToDelete?.name}"? This action cannot be undone.`}
        confirmText="Delete"
        variant="danger"
        isLoading={isDeleting}
      />

      {/* API Key Display Dialog */}
      {regeneratedApiKey && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="bg-white rounded-lg shadow-xl max-w-md w-full mx-4 p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-2">
              Save Your API Key
            </h3>
            <p className="text-sm text-gray-600 mb-4">
              API key for <strong>{regeneratedApiKey.appName}</strong> has been created.
              Please copy and store it securely. <strong>You won&apos;t be able to see it again.</strong>
            </p>
            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3 mb-4">
              <p className="text-xs text-yellow-800">
                <strong>Important:</strong> Full API Key is only shown on creation and regeneration.
                Once created, the full key cannot be retrieved again (stored as hash).
              </p>
            </div>

            <div className="relative">
              <div className="bg-gray-50 border border-gray-200 rounded-lg p-3 pr-12 break-all font-mono text-sm">
                {regeneratedApiKey.key}
              </div>
              <button
                onClick={handleCopyApiKey}
                className="absolute right-2 top-1/2 -translate-y-1/2 p-2 text-gray-400 hover:text-gray-600 transition-colors cursor-pointer"
                title="Copy to clipboard"
              >
                {copiedKey ? (
                  <Check className="w-4 h-4 text-green-600" />
                ) : (
                  <Copy className="w-4 h-4" />
                )}
              </button>
            </div>

            <div className="mt-6 flex justify-end">
              <Button onClick={handleCloseApiKeyDialog}>
                Close
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
