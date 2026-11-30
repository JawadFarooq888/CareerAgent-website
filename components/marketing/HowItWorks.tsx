import { CalendarCheck, FileText, Rocket, Trophy } from "lucide-react";
import { SectionHeading } from "@/components/marketing/SectionHeading";
import { getPageText } from "@/lib/page-content";

const icons = [CalendarCheck, FileText, Rocket, Trophy];

export async function HowItWorks() {
  const { t } = await getPageText();
  // A step with a blank title is hidden.
  const steps = [1, 2, 3, 4]
    .map((n) => ({
      icon: icons[n - 1],
      title: t(`home.how.${n}.title`),
      description: t(`home.how.${n}.description`),
    }))
    .filter((s) => s.title);
  if (steps.length === 0) return null;

  return (
    <section className="relative overflow-hidden bg-mist-50 py-20 sm:py-28">
      <div
        aria-hidden="true"
        className="bg-dot-grid pointer-events-none absolute inset-0 opacity-[0.06]"
      />
      <div className="container-page relative">
        <SectionHeading
          eyebrow={t("home.how.eyebrow")}
          title={t("home.how.title")}
          description={t("home.how.description")}
        />

        <ol className="relative mt-16 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          <div
            aria-hidden="true"
            className="absolute left-[12.5%] right-[12.5%] top-7 hidden h-px bg-gradient-to-r from-brand-500/0 via-brand-500/40 to-brand-500/0 lg:block"
          />
          {steps.map((step, i) => (
            <li key={i} className="relative flex flex-col items-center text-center">
              <span className="relative z-10 flex h-14 w-14 items-center justify-center rounded-2xl border border-brand-500/30 bg-white text-brand-600 shadow-md shadow-brand-700/10">
                <step.icon size={22} />
              </span>
              <div className="mt-6 flex-1 rounded-2xl border border-ink-950/10 bg-white p-6 transition-colors hover:border-brand-500/40 hover:shadow-md">
                <span className="text-xs font-semibold uppercase tracking-widest text-brand-600">
                  Step {String(i + 1).padStart(2, "0")}
                </span>
                <h3 className="mt-2 text-lg font-semibold text-ink-950">{step.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-ink-900/70">{step.description}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
