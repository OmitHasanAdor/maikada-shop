import { Suspense } from "react";
import { requireRole } from "@/lib/require-role";
import DashboardLayout from "@/components/DashboardLayout";

export const metadata = {
  title: {
    template: "%s | Maikada Admin",
    default: "Admin Dashboard",
  },
  description: "Maikada admin panel — manage products, orders and customers.",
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
      <div className="flex flex-col items-center gap-3">
        <div className="h-10 w-10 animate-spin rounded-full border-2 border-[#C9B896]/40 border-t-[#5C0A0A]" />
        <p className="text-sm font-medium text-[#5C0A0A]">
          Checking access...
        </p>
      </div>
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