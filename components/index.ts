// Global components
export { default as ProgressBar } from "./ProgressBar";
export { default as ProtectedRoute } from "./ProtectedRoute";

// Layout components
export { default as Sidebar } from "./layout/Sidebar";
export { default as Header } from "./layout/Header";
export { default as DashboardLayout } from "./layout/DashboardLayout";

// UI components
export { default as MicrosoftLoginButton } from "./ui/MicrosoftLoginButton";
export { default as Copyright } from "./ui/Copyright";
export { default as Button } from "./ui/Button";
export { default as Input } from "./ui/Input";
export { default as Textarea } from "./ui/Textarea";
export { default as ColorPicker } from "./ui/ColorPicker";
export { default as PageHeader } from "./ui/PageHeader";
export { Sheet, SheetHeader, SheetContent, SheetFooter } from "./ui/Sheet";
export { default as Table } from "./ui/Table";
export type { Column } from "./ui/Table";
export { default as TableActions } from "./ui/TableActions";
export { default as ConfirmDialog } from "./ui/ConfirmDialog";
export { default as Dropdown } from "./ui/Dropdown";
export type { DropdownOption } from "./ui/Dropdown";
export { default as SearchableUserSelect } from "./ui/SearchableUserSelect";
export { default as SearchableSelect } from "./ui/SearchableSelect";
export type { SelectOption } from "./ui/SearchableSelect";
export { default as MultiSelectUserDropdown } from "./ui/MultiSelectUserDropdown";
export { default as Pagination } from "./ui/Pagination";

// Feature components - Practices
export { default as CreatePracticeForm } from "./practices/CreatePracticeForm";
export { default as EditPracticeForm } from "./practices/EditPracticeForm";
export { default as PracticeList } from "./practices/PracticeList";
export { default as PracticeColorBadge } from "./practices/PracticeColorBadge";
export { default as PracticeCodeBadge } from "./practices/PracticeCodeBadge";
export { default as PracticeCodeColorBadge } from "./practices/PracticeCodeColorBadge";
export { default as PracticeStatusBadge } from "./practices/PracticeStatusBadge";

// Feature components - Profile
export { ProfileHeader, ProfileSection, ProfileSkeleton } from "./profile";

// Feature components - Employees
export { ChangeRoleDialog, UserAvatar, UserFilters, UserList, UserRoleBadge, UserStatusBadge } from "./employees";

// Feature components - Clients
export { ClientList, ClientFilters, ClientStatusBadge, CreateClientForm, EditClientForm } from "./clients";

// Feature components - Applications
export { default as ApplicationList } from "./applications/ApplicationList";
export { default as CreateApplicationForm } from "./applications/CreateApplicationForm";
export { default as EditApplicationForm } from "./applications/EditApplicationForm";

// Feature components - Projects
export {
  CreateProjectForm,
  ProjectList,
  ProjectFilters,
  ProjectStatusBadge,
  ProjectPriorityBadge,
} from "./projects";