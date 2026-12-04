import TrackOrderClient from "./TrackOrderClient";

export const metadata = {
  title: "Track Order | Maikada",
  description:
    "Track your Maikada order status in real-time. Enter your order ID to see delivery updates.",
  openGraph: {
    title: "Track Order | Maikada",
    description:
      "Track your Maikada order status in real-time. Enter your order ID to see delivery updates.",
    type: "website",
  },
};

export default function TrackOrderPage() {
  return <TrackOrderClient />;
}