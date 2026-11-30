import { Hero } from "@/components/marketing/Hero";
import { StatsSection } from "@/components/marketing/StatsSection";
import { ServicesGrid } from "@/components/marketing/ServicesGrid";
import { ComparisonSection } from "@/components/marketing/ComparisonSection";
import { HowItWorks } from "@/components/marketing/HowItWorks";
import { TestimonialsPreview } from "@/components/marketing/TestimonialsPreview";
import { BlogPreview } from "@/components/marketing/BlogPreview";
import { FaqPreview } from "@/components/marketing/FaqPreview";
import { CTASection } from "@/components/marketing/CTASection";
import { FadeIn } from "@/components/marketing/FadeIn";

// The homepage shows blog posts and testimonials from the admin panel. Admin
// changes refresh it on demand; this is an hourly backstop.
export const revalidate = 3600;

export default function HomePage() {
  return (
    <>
      <Hero />
      <FadeIn>
        <StatsSection />
      </FadeIn>
      <FadeIn>
        <ServicesGrid limit={6} />
      </FadeIn>
      <FadeIn>
        <ComparisonSection />
      </FadeIn>
      <FadeIn>
        <HowItWorks />
      </FadeIn>
      <FadeIn>
        <TestimonialsPreview />
      </FadeIn>
      <FadeIn>
        <BlogPreview />
      </FadeIn>
      <FadeIn>
        <FaqPreview />
      </FadeIn>
      <FadeIn>
        <CTASection />
      </FadeIn>
    </>
  );
}
