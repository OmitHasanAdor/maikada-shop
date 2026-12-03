import NotFoundClient from "@/components/NotFoundClient";

export const metadata = {
  title: "Page Not Found | Maikada",
  description:
    "This page is not in the Maikada collection. Browse hijabs, burkhas and modest outfits.",
  robots: { index: false, follow: false },
};

export default function NotFound() {
  return <NotFoundClient />;
}