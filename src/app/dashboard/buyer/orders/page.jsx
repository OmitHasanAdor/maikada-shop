import OrdersClient from "./OrdersClient";

export const metadata = {
  title: "My orders",
  robots: { index: false, follow: false },
};

export default function BuyerOrdersPage() {
  return <OrdersClient />;
}