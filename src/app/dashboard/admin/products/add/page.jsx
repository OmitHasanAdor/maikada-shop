import { Suspense } from "react";
import AddProductClient from "./AddProductClient";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Add Product",
  robots: { index: false, follow: false },
};

function AddFallback() {
  return (
    <div className="flex min-h-[40vh] items-center justify-center bg-[#F7F3EE] p-8">
      <p className="text-sm text-[#C9B896]">Loading form...</p>
    </div>
  );
}

export default function AddProductPage() {
  return (
    <Suspense fallback={<AddFallback />}>
      <AddProductClient />
    </Suspense>
  );
}