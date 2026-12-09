import { Suspense } from "react";
import Banner from "@/components/Banner";
import ShopByCategory from "@/components/ShopByCategory";
import FeaturedProducts from "@/components/FeaturedProducts";
import TrendingNow from "@/components/TrendingNow";
import BestSellers from "@/components/BestSellers";
import WhatIsMaikada from "@/components/WhatIsMaikada";
import WhyMaikada from "@/components/WhyMaikada";
import { ProductGridSkeleton } from "@/components/ProductCardSkeleton";
import OurProducts from "@/components/OurProducts";

import {
  getCategories,
  getFeatured,
  getNewArrivals,
  getBestSellers,
  getProducts,
} from "@/lib/api";

async function FeaturedSection() {
  const products = await getFeatured().catch(() => []);
  return <FeaturedProducts products={products} />;
}

async function TrendingSection() {
  const products = await getNewArrivals().catch(() => []);
  return <TrendingNow products={products} />;
}

async function BestSection() {
  const products = await getBestSellers().catch(() => []);
  return <BestSellers products={products} />;
}

async function OurProductsSection() {
  const products = await getProducts().catch(() => []);
  return <OurProducts products={products} />;
}

async function CategorySection() {
  const categories = await getCategories().catch(() => []);
  return <ShopByCategory categories={categories} />;
}

function SectionShell({ children, dark = false }) {
  return (
    <section
      className={
        dark
          ? "bg-gradient-to-r from-[#5C0A0A] to-[#7A1212] py-12 sm:py-16"
          : "bg-white py-12 sm:py-16"
      }
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-8 h-8 w-40 animate-pulse rounded-lg bg-[#E8DFD8]/80" />
        {children}
      </div>
    </section>
  );
}

export default function HomePage() {
  return (
    <>
      <Banner />

      {/* <Suspense
        fallback={
          <SectionShell>
            <ProductGridSkeleton count={5} />
          </SectionShell>
        }
      >
        <CategorySection />
      </Suspense> */}

      <Suspense
        fallback={
          <SectionShell>
            <ProductGridSkeleton count={4} />
          </SectionShell>
        }
      >
        <FeaturedSection />
      </Suspense>

      {/* <Suspense
        fallback={
          <SectionShell dark>
            <ProductGridSkeleton count={4} />
          </SectionShell>
        }
      >
        <TrendingSection />
      </Suspense> */}

     <Suspense
  fallback={
    <SectionShell>
      <ProductGridSkeleton count={8} />
    </SectionShell>
  }
>
  <OurProductsSection />
</Suspense>

      {/* <Suspense
        fallback={
          <SectionShell>
            <ProductGridSkeleton count={4} />
          </SectionShell>
        }
      >
        <BestSection />
      </Suspense> */}

      <WhatIsMaikada />
      <WhyMaikada />
    </>
  );
}