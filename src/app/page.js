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
      <ShopByCategory categories={categories} />
      <FeaturedProducts products={featured} />
      <TrendingNow products={trending} />
      <BestSellers products={bestSellers} />
      <WhatIsMaikada />
      <WhyMaikada />
    </>
  );
}