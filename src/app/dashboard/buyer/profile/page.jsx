import { headers } from "next/headers";
import Link from "next/link";
import { auth } from "@/lib/auth";
import ProfileClient from "./ProfileClient";

export const metadata = {
  title: "Profile",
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

export default async function BuyerProfilePage() {
  const user = await getOptionalUser();

  return (
    <ProfileClient
      user={
        user
          ? {
              name: user.name || "",
              email: user.email || "",
              phone: user.phone || "",
            }
          : null
      }
    />
  );
}