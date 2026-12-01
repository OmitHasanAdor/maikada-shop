import { Suspense } from "react";
import { requireRole } from "@/lib/require-role";
import DashboardLayout from "@/components/DashboardLayout";

export const metadata = {
  title: {
    template: "%s | Maikada Admin",
    default: "Admin Dashboard",
  },
  robots: { index: false, follow: false },
};

async function AdminShell({ children }) {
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

function AdminFallback() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#FBF8F1]">
      <p className="text-sm text-rose-400">Checking access...</p>
    </div>
  );
}

export default function AdminLayout({ children }) {
  return (
    <Suspense fallback={<AdminFallback />}>
      <AdminShell>{children}</AdminShell>
    </Suspense>
  );
}