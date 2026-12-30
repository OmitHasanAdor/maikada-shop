import { Suspense } from "react";
import EditProductClient from "./EditProductClient";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Edit Product",
  robots: { index: false, follow: false },
};

function EditFallback() {
  return (
    <div className="flex min-h-[40vh] items-center justify-center bg-[#F7F3EE] p-8">
      <p className="text-sm text-[#C9B896]">Loading product...</p>
    </div>
  );
}

export default async function EditProductPage({ params }) {
  const { id } = await params;

  return (
    <Suspense fallback={<EditFallback />}>
      <EditProductClient productId={id} />
    </Suspense>
  );
}