import AdminDashboardClient from "./AdminDashboardClient";

export const metadata = {
  title: "Dashboard",
  description:
    "Maikada admin overview — products, orders and inventory at a glance.",
};

export default function AdminDashboardPage() {
  return <AdminDashboardClient />;
}