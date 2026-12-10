import { headers } from "next/headers";
import DashboardLayout from "@/components/DashboardLayout";
import { auth } from "@/lib/auth"; // better-auth server instance

export const metadata = {
  title: {
    template: "%s | Maikada",
    default: "My account",
  },
  robots: { index: false, follow: false },
};

async function getOptionalUser() {
  try {
    const session = await auth.api.getSession({
      headers: await headers(),
    });
    return session?.user || null;
  } catch {
    return null;
  }
}

export default async function BuyerLayout({ children }) {
  const user = await getOptionalUser();

  // Admin accidentally here → still OK, or redirect:
  if (user?.role === "admin") redirect("/dashboard/admin");

  return (
    <DashboardLayout
      role="buyer"
      userName={user?.name || "Guest"}
      userEmail={user?.email || ""}
    >
      {children}
    </DashboardLayout>
  );
}