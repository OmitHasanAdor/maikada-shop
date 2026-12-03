import UnauthorizedClient from "./UnauthorizedClient";

export const metadata = {
  title: "Access Restricted | Maikada",
  description: "You do not have permission to view this page.",
  robots: { index: false, follow: false },
};

export default function UnauthorizedPage() {
  return <UnauthorizedClient />;
}