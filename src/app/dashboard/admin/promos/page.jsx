import PromosAdminClient from "./PromosAdminClient";

export const metadata = {
  title: "Promos | Admin",
  robots: { index: false, follow: false },
};

export default function AdminPromosPage() {
  return <PromosAdminClient />;
}