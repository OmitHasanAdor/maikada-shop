import MarketingClient from "./MarketingClient";

export const metadata = {
  title: "Marketing",
  robots: { index: false, follow: false },
};

export default function AdminMarketingPage() {
  return <MarketingClient />;
}