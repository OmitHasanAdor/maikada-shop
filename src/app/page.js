import Banner from "@/components/Banner";
import WhatIsMaikada from "@/components/WhatIsMaikada";
import WhyMaikada from "@/components/WhyMaikada";
import ProductsSectionClient from "@/components/ProductsSectionClient";
import WelcomePopup from "@/components/WelcomePopup";
import { getFeatured, getProducts } from "@/lib/api";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [featured, products] = await Promise.all([
    getFeatured().catch(() => []),
    getProducts().catch(() => []),
  ]);

  return (
    <>
      <Banner />
      <ProductsSectionClient
        initialFeatured={featured}
        initialProducts={products}
      />
      <WhatIsMaikada />
      <WhyMaikada />
      <WelcomePopup />
    </>
  );
}