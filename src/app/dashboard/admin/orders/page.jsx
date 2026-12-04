import AdminOrdersClient from "./AdminOrdersClient";

export const metadata = {
  title: "Orders",
  description: "Manage Maikada COD orders and update delivery statuses.",
};

export default function AdminOrdersPage() {
  return <AdminOrdersClient />;
}