import Banner from "@/components/Banner";
import ShopByCategory from "@/components/ShopByCategory";
import FeaturedProducts from "@/components/FeaturedProducts";
import TrendingNow from "@/components/TrendingNow";
import BestSellers from "@/components/BestSellers";
import WhatIsMaikada from "@/components/WhatIsMaikada";
import WhyMaikada from "@/components/WhyMaikada";
import {
  getCategories,
  getFeatured,
  getNewArrivals,
  getBestSellers,
} from "@/lib/api";

export const metadata = {
  title: "Maikada | Modest Fashion",
  description:
    "Elegant burkhas, hijabs, niqabs and complete Islamic outfits. Modest fashion for the modern woman — Cash on Delivery across Bangladesh.",
  openGraph: {
    title: "Maikada | Modest Fashion",
    description:
      "Modest fashion boutique — burkha, hijab, niqab and outfits. Modesty meets elegance.",
    type: "website",
  },
};

export default async function HomePage() {
  const [categories, featured, trending, bestSellers] = await Promise.all([
    getCategories().catch(() => []),
    getFeatured().catch(() => []),
    getNewArrivals().catch(() => []),
    getBestSellers().catch(() => []),
  ]);

  return (
    <>
      <Banner />
      {/* <ShopByCategory categories={categories} /> */}
      <FeaturedProducts products={featured} />
      <TrendingNow products={trending} />
      {/* <BestSellers products={bestSellers} /> */}
      <WhatIsMaikada />
      <WhyMaikada />
    </>
  );
}