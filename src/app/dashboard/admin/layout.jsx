// src/app/dashboard/admin/layout.jsx
import { requireRole } from "@/lib/require-role";
import DashboardLayout from "@/components/DashboardLayout";

export const metadata = {
  title: {
    template: "%s | Maikada Admin",
    default: "Admin Dashboard",
  },
  robots: { index: false, follow: false },
};

export default async function AdminLayout({ children }) {
  const user = await requireRole("admin");

  return (
    <DashboardLayout
      role="admin"
      userName={user.name}
      userEmail={user.email}
    >
      {children}
    </DashboardLayout>
  );
}