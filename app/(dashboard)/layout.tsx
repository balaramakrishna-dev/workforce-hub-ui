import { DashboardLayout } from "@/components";

export default function Layout({ children }: { readonly children: React.ReactNode }) {
  return <DashboardLayout>{children}</DashboardLayout>;
}
