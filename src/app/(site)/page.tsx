import { StoryStage } from "@/components/hero/StoryStage";
import { CollectionShowcase } from "@/components/catalog/CollectionShowcase";
import { BrandsSection } from "@/components/catalog/BrandsSection";
import { EditorialSection } from "@/components/editorial/EditorialSection";
import { Showroom } from "@/components/showroom/Showroom";
import { StyleQuiz } from "@/components/style-quiz/StyleQuiz";
import { TryOnTeaser } from "@/components/tryon/TryOnTeaser";
import { BrandStory } from "@/components/about/BrandStory";
import { VisitSection } from "@/components/contact/VisitSection";
import { LocalBusinessJsonLd } from "@/components/seo/LocalBusinessJsonLd";

export default function Home() {
  return (
    <>
      <StoryStage />
      <BrandsSection />
      <CollectionShowcase />
      <EditorialSection />
      <Showroom />
      <StyleQuiz />
      <TryOnTeaser />
      <BrandStory />
      <VisitSection />
      <LocalBusinessJsonLd />
    </>
  );
}
