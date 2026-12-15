import Banner from "@/components/Banner";
import WhatIsMaikada from "@/components/WhatIsMaikada";
import WhyMaikada from "@/components/WhyMaikada";
import FeaturedBlock from "@/components/FeaturedBlock";
import OurProductsBlock from "@/components/OurProductsBlock";

export default function HomePage() {
  return (
    <>
      <Banner />
      <FeaturedBlock />
      <OurProductsBlock />
      <WhatIsMaikada />
      <WhyMaikada />
    </>
  );
}