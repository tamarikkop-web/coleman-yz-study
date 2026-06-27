import ClosedSurvey from "@/components/ClosedSurvey";
import FinalCta from "@/components/FinalCta";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import Hero from "@/components/Hero";
import MarqueeStrip from "@/components/MarqueeStrip";
import ResearchOutcomes from "@/components/ResearchOutcomes";
import ResearchBlocks from "@/components/ResearchBlocks";
import Survey from "@/components/Survey";
import WhatYouGet from "@/components/WhatYouGet";
import { archetypes } from "@/data/archetypes";

type PageProps = {
  searchParams?: {
    result?: string;
  };
};

export default function Home({ searchParams }: PageProps) {
  const isActive = process.env.NEXT_PUBLIC_SURVEY_IS_ACTIVE !== "false";
  const sharedArchetype =
    searchParams?.result && searchParams.result in archetypes
      ? archetypes[searchParams.result as keyof typeof archetypes]
      : null;

  return (
    <>
      <Header />
      <main>
        <Hero sharedArchetype={sharedArchetype} />
        <MarqueeStrip />
        <ResearchBlocks />
        <WhatYouGet />
        <ResearchOutcomes />
        <FinalCta />
        {isActive ? <Survey /> : <ClosedSurvey />}
      </main>
      <Footer />
    </>
  );
}
