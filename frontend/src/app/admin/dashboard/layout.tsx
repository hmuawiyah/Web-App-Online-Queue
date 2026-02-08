import type { Metadata } from "next";
import { AdminShell } from "./components/admin-shell";

export const metadata: Metadata = {
  title: "Admin Dashboard | Online Queue",
  description: "Manage your queue system efficiently",
};

export default function DashboardLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <AdminShell>
      {children}
    </AdminShell>
  );
}
