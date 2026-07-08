import { HeroSection } from "@/components/home/hero-section";
import { MainCategories } from "@/components/home/main-categories";
import { FeaturedProducts } from "@/components/home/featured-products";
import { WhyChooseUs } from "@/components/home/why-choose-us";

export default function Home() {
  return (
    <>
      <HeroSection />
      <MainCategories />
      <FeaturedProducts />
      <WhyChooseUs />
    </>
  );
}
