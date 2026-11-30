import { PageHero } from "@/components/marketing/PageHero";
import { Markdown } from "@/components/marketing/Markdown";
import { getPageText } from "@/lib/page-content";

// Shared layout for the Privacy Policy, Terms and Refund Policy pages. Their
// text is edited in Admin → Page Content → Legal.
export async function LegalPage({
  title,
  updatedKey,
  bodyKey,
}: {
  title: string;
  updatedKey: string;
  bodyKey: string;
}) {
  const { t } = await getPageText();

  return (
    <>
      <PageHero title={title} description={`Last updated: ${t(updatedKey)}`} />

      <section className="bg-white py-16 sm:py-20">
        <div className="container-page prose prose-neutral mx-auto max-w-3xl prose-headings:text-ink-950 prose-a:text-brand-600">
          <Markdown>{t(bodyKey)}</Markdown>
        </div>
      </section>
    </>
  );
}
