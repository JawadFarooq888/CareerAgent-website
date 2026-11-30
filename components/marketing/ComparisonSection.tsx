import { Check, X } from "lucide-react";
import { SectionHeading } from "@/components/marketing/SectionHeading";
import { getPageText } from "@/lib/page-content";

export async function ComparisonSection() {
  const { t } = await getPageText();
  // A row with a blank topic is hidden.
  const rows = [1, 2, 3, 4, 5]
    .map((n) => ({
      label: t(`home.comparison.${n}.label`),
      alone: t(`home.comparison.${n}.alone`),
      withUs: t(`home.comparison.${n}.with`),
    }))
    .filter((r) => r.label);
  if (rows.length === 0) return null;

  return (
    <section className="bg-mist-50 py-20 sm:py-28">
      <div className="container-page">
        <SectionHeading
          eyebrow={t("home.comparison.eyebrow")}
          title={t("home.comparison.title")}
          description={t("home.comparison.description")}
        />

        <div className="mx-auto mt-14 grid max-w-4xl gap-5 sm:grid-cols-2">
          <div className="rounded-2xl border border-black/5 bg-white p-6 sm:p-8">
            <span className="inline-flex items-center gap-2 text-sm font-semibold text-ink-900/70">
              <X size={16} className="text-red-500" /> {t("home.comparison.aloneLabel")}
            </span>
            <ul className="mt-5 space-y-3">
              {rows.map((row, i) => (
                <li key={i} className="rounded-lg bg-mist-50 p-3">
                  <p className="text-xs font-semibold uppercase tracking-wide text-ink-900/70">
                    {row.label}
                  </p>
                  <p className="mt-1 text-sm text-ink-900/70">{row.alone}</p>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-2xl border border-brand-500/30 bg-white p-6 shadow-sm sm:p-8">
            <span className="inline-flex items-center gap-2 text-sm font-semibold text-brand-600">
              <Check size={16} /> {t("home.comparison.withLabel")}
            </span>
            <ul className="mt-5 space-y-3">
              {rows.map((row, i) => (
                <li key={i} className="rounded-lg bg-brand-500/5 p-3">
                  <p className="text-xs font-semibold uppercase tracking-wide text-ink-900/70">
                    {row.label}
                  </p>
                  <p className="mt-1 text-sm font-medium text-ink-950">{row.withUs}</p>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
