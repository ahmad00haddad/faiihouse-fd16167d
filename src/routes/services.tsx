import { createFileRoute, Link } from "@tanstack/react-router";
import Fold from "@/components/Fold";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import Reveal from "@/components/Reveal";
import BudgetCalculatorWidget from "@/components/BudgetCalculatorWidget";
import { useSiteContent } from "@/hooks/use-site-content";
import { servicePages } from "@/data/service-pages";
import { Film, Megaphone, Palette, Camera, Lightbulb, Music, ArrowLeft, type LucideIcon } from "lucide-react";

const iconMap: Record<string, LucideIcon> = { Film, Megaphone, Palette, Camera, Lightbulb, Music };
import { pageMeta } from "@/lib/seo";

export const Route = createFileRoute("/services")({
  component: ServicesPage,
  head: () =>
    pageMeta({
      path: "/services",
      title: "خدمات التصوير والإخراج والمونتاج في الأردن | Faii House",
      description:
        "تصوير فيديو، إخراج، مدير تصوير DOP، إعلانات، وثائقيات، مونتاج وتلوين سينمائي. فَيّ هاوس من إربد وبتشتغل بكل الأردن.",
    }),
});

function ServicesPage() {
  const { services } = useSiteContent();
  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />

      <section className="pt-28 md:pt-40 pb-8 md:pb-16 px-6 lg:px-10">
        <div className="max-w-5xl mx-auto">
          <Reveal>
            <div className="text-xs tracking-[0.35em] text-primary mb-4">— SERVICES</div>
            <h1 className="font-display text-5xl md:text-7xl text-foreground leading-tight text-balance">
              كل ما تحتاجه <br /><span className="text-primary">تحت سقف واحد.</span>
            </h1>
          </Reveal>
          <Reveal delay={120}>
            <p className="mt-4 md:mt-8 text-lg text-muted-foreground leading-relaxed max-w-2xl">
              من السيناريو إلى التسليم النهائي — نقدّم خدمة سينمائية متكاملة بمعايير عالمية.
            </p>
          </Reveal>
        </div>
      </section>

      <section className="pb-12 md:pb-24 px-6 lg:px-10">
        <div className="max-w-7xl mx-auto grid md:grid-cols-2 gap-2 md:gap-6">
          {services.map((s, i) => {
            const Icon = iconMap[(s as { icon?: string }).icon ?? "Film"] ?? Film;
            return (
              <Reveal key={s.title} delay={i * 60}>
                <div className="group relative px-4 py-1 md:p-10 rounded-3xl border border-border bg-surface hover:bg-surface-elevated transition-all duration-500 overflow-hidden">
                  <div className="absolute top-0 right-0 w-40 h-40 bg-primary/5 blur-3xl rounded-full -translate-y-1/2 translate-x-1/2 group-hover:bg-primary/15 transition-all" />
                  <div className="relative flex items-start gap-4 md:gap-6">
                    <div className="shrink-0 max-md:mt-2 w-10 h-10 md:w-14 md:h-14 rounded-2xl bg-gradient-primary flex items-center justify-center text-primary-foreground">
                      <Icon size={24} />
                    </div>
                    <div className="flex-1">
                      <div className="hidden md:block font-display text-xs text-primary tracking-[0.3em]">
                        {String(i + 1).padStart(2, "0")} / 06
                      </div>
                      <Fold as="h2" title={s.title} titleClassName="md:mt-2 text-lg md:text-2xl text-foreground">
                        <p className="md:mt-3 text-muted-foreground leading-relaxed">{s.desc}</p>
                      </Fold>
                    </div>
                  </div>
                </div>
              </Reveal>
            );
          })}
        </div>
      </section>

      <section className="pb-12 md:pb-24 px-6 lg:px-10">
        <div className="max-w-7xl mx-auto">
          <Reveal>
            <h2 className="font-display text-4xl md:text-6xl text-foreground mb-5 md:mb-10">على مين بتدوّر؟</h2>
          </Reveal>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-2 md:gap-4">
            {servicePages.map((p) => (
              <Link
                key={p.slug}
                to="/services/$slug"
                params={{ slug: p.slug }}
                className="group rounded-2xl border border-border bg-surface p-4 md:p-6 hover:border-primary transition-all"
              >
                <h3 className="text-lg text-foreground group-hover:text-primary transition-colors">{p.nav}</h3>
                <span className="mt-2 md:mt-4 inline-flex items-center gap-1 text-sm text-primary">
                  التفاصيل <ArrowLeft size={14} />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="py-10 md:py-20 px-6 lg:px-10 border-t border-border">
        <div className="max-w-7xl mx-auto">
          <Reveal>
            <BudgetCalculatorWidget />
          </Reveal>
        </div>
      </section>

      <section className="py-12 md:py-24 px-6 lg:px-10 border-t border-border">
        <div className="max-w-4xl mx-auto text-center">
          <Reveal>
            <h2 className="font-display text-4xl md:text-6xl text-foreground text-balance">
              جاهز لنبدأ المشروع التالي؟
            </h2>
            <Link to="/contact" className="plaque plaque-orange mt-8">
              تواصل معنا <ArrowLeft size={18} />
            </Link>
          </Reveal>
        </div>
      </section>

      <SiteFooter />
    </div>
  );
}
