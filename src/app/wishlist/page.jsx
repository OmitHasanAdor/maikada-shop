import WishlistClient from "./WishlistClient";

export const metadata = {
  title: "Wishlist",
  description: "Your saved Maikada favourites — modest fashion for later.",
  robots: { index: false, follow: false },
};

export default function WishlistPage() {
  return <WishlistClient />;
}