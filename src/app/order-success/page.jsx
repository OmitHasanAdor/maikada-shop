import { Suspense } from "react";
import OrderSuccessClient from "./OrderSuccessClient";

export const metadata = {
  title: "Order Confirmed",
  description: "Your Maikada COD order has been placed successfully.",
  robots: { index: false, follow: false },
};

export default function OrderSuccessPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[50vh] items-center justify-center bg-[#F7F3EE]">
          <p className="text-sm text-[#C9B896]">Loading...</p>
        </div>
      }
    >
      <OrderSuccessClient />
    </Suspense>
  );
}