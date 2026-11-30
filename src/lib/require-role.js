import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";

/**
 * Role guard for Maikada Admin Dashboard
 * - Guest / Buyer → Admin page access করতে পারবে না
 * - শুধু role === "admin" হলে access পাবে
 */
export async function requireRole(requiredRole) {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  // Login করা নাই → login page-এ পাঠাও
  if (!session?.user) {
    redirect("/signin");
  }

  // Better Auth user object-এ role থাকতে হবে
  const role = session.user.role || "buyer";

  // Role match না করলে unauthorized
  if (role !== requiredRole) {
    console.warn(
      `Access Denied. Required: ${requiredRole}, Found: ${role} (user: ${session.user.email})`
    );
    redirect("/unauthorized");
  }

  return {
    id: session.user.id,
    name: session.user.name,
    email: session.user.email,
    role,
  };
}