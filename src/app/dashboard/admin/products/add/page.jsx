import AddProductClient from "./AddProductClient";

export const metadata = {
  title: "Add Product",
  robots: { index: false, follow: false },
};

export default function AddProductPage() {
  return <AddProductClient />;
}