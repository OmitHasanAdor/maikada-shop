import EditProductClient from "./EditProductClient";

export const metadata = {
  title: "Edit Product",
  robots: { index: false, follow: false },
};

export default async function EditProductPage({ params }) {
  const { id } = await params;
  return <EditProductClient productId={id} />;
}