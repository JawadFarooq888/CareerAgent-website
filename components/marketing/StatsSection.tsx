import { cn } from "@/lib/utils";
import { getPageText } from "@/lib/page-content";

export async function StatsSection() {
  const { t } = await getPageText();
  // A stat with a blank number is hidden; if none are left, so is the strip.
  const stats = [1, 2, 3, 4]
    .map((n) => ({ value: t(`home.stats.${n}.value`), label: t(`home.stats.${n}.label`) }))
    .filter((s) => s.value);
  if (stats.length === 0) return null;

  return (
    <section className="border-y border-black/5 bg-white py-14">
      <div className="container-page grid grid-cols-2 gap-y-8 sm:grid-cols-4 sm:gap-y-0">
        {stats.map((stat, index) => (
          <div
            key={index}
            className={cn("px-4 text-center", index !== 0 && "sm:border-l sm:border-black/5")}
          >
            <p className="text-3xl font-bold text-ink-950 sm:text-4xl">{stat.value}</p>
            <p className="mt-1.5 text-sm text-ink-900/70">{stat.label}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
