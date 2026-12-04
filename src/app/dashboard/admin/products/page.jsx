import AdminProductsClient from "./AdminProductsClient";

export const metadata = {
  title: "Products",
  description: "Create, edit and manage Maikada product inventory.",
};

export default function AdminProductsPage() {
  return <AdminProductsClient />;
}