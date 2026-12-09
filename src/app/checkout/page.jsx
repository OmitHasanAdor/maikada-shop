import CheckoutClient from "./CheckoutClient";

export const metadata = {
  title: "Checkout",
  description: "Complete your Maikada order with Cash on Delivery.",
  robots: { index: false, follow: false },
};

export default function CheckoutPage() {
  return <CheckoutClient />;
}