import CartClient from "./CartClient";

export const metadata = {
  title: "Cart",
  description: "Your Maikada shopping cart — Cash on Delivery available.",
  robots: { index: false, follow: false },
};

export default function CartPage() {
  return <CartClient />;
}