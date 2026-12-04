import OrderSuccessClient from "./OrderSuccessClient";

export const metadata = {
  title: "Order Confirmed | Maikada",
  description:
    "Your Maikada order has been placed successfully. Save your order ID to track it later.",
  robots: { index: false, follow: false }, // অর্ডার কনফার্মেশন — ইনডেক্স দরকার নেই
};

export default function OrderSuccessPage() {
  return <OrderSuccessClient />;
}