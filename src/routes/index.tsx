import { createFileRoute, Link } from "@tanstack/react-router";
import { Play } from "lucide-react";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import Reveal from "@/components/Reveal";
import Fold from "@/components/Fold";
import Sign from "@/components/Sign";
import WorkWall, { WorkTile } from "@/components/WorkWall";
import CountUp from "@/components/CountUp";
import { homeWorks } from "@/data/work-layout";
import { useSiteContent } from "@/hooks/use-site-content";
import { pageMeta } from "@/lib/seo";

const heroStill = "/faii/hero-khanzaid.webp";

export const Route = createFileRoute("/")({
  component: HomePage,
  head: () => {
    const seo = pageMeta({
      path: "/",
      title: "Faii House | فَيّ هاوس — تصوير وإخراج وإنتاج فيديو في إربد والأردن",
      description:
        "فريق إنتاج سينمائي من إربد، الأردن. مصور فيديو، مخرج، ومدير تصوير لإعلانك، فيلمك، أو الوثائقي، مع مونتاج وتلوين سينمائي.",
    });
    return {
      ...seo,
      links: [...seo.links, { rel: "preload", as: "image", href: heroStill, media: "(min-width: 701px)", fetchPriority: "high" as const },
        { rel: "preload", as: "image", href: "/faii/hero-khanzaid-m.webp", media: "(max-width: 700px)", fetchPriority: "high" as const }],
    };
  },
});


function SectionHead({ title, to, link }: { title: string; to: "/portfolio" | "/services"; link: string }) {
  return (
    <div className="flex flex-wrap items-end gap-x-6 gap-y-2 mb-6 lg:mb-12 px-3 sm:px-0">
      <Sign className="sign-section" parts={[{ text: title }]} />
      <div className="flex flex-1 items-center gap-5 lg:ps-24 min-w-56">
        <span className="sign-rule" />
        <img src="/faii/star.svg" alt="" className="h-8 w-8" />
        <Link to={to} className="link-sign">{link}</Link>
      </div>
    </div>
  );
}

function HomePage() {
  const content = useSiteContent();
  const { hero, stats, services, portfolio, showreelUrl } = content;
  const [banner, ...wall] = homeWorks(portfolio);

  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />

      {/* HERO */}
      <section className="relative min-h-svh overflow-hidden bg-[#0c131b] flex flex-col">
        <picture>
          <source media="(max-width: 700px)" srcSet="/faii/hero-khanzaid-m.webp" />
          <img src={heroStill} alt="لقطة من إعلان خان زيد: أصدقاء حول النار فوق أضواء المدينة" fetchPriority="high" decoding="async" className="hero-still" />
        </picture>
        <div className="hero-tone" />
        <div className="stock" />

        <div className="relative flex-1 flex flex-col justify-between w-full max-w-[1600px] mx-auto px-6 lg:px-16 pt-28 lg:pt-32 pb-8 lg:pb-11">
          <Sign
            as="h1"
            animate
            className="sign-hero"
            parts={[
              { text: hero.title1 },
              { text: hero.titleHighlight, accent: true },
              { text: hero.tagline, br: true },
            ]}
          />
          <div className="flex items-end justify-between gap-6">
            <div className="grid sm:flex gap-3 sm:gap-4 w-full sm:w-auto">
              <Link to="/portfolio" className="plaque plaque-orange">شاهد أعمالنا</Link>
              <a href="/quote-builder/index.html" target="_blank" rel="noopener noreferrer" className="plaque plaque-brick">
                احسب تكلفتك
              </a>
            </div>
            <div className="hidden md:block text-end font-display" aria-hidden="true">
              <div className="text-3xl leading-snug">خان زيد</div>
              <div className="text-xl text-primary">إعلان</div>
            </div>
          </div>
        </div>
      </section>

      {/* STATS */}
      <section className="border-y border-border bg-surface/40">
        <div className="max-w-[1600px] mx-auto px-6 lg:px-10 py-10 md:py-16">
          <Reveal>
            <div className="text-center mb-6 md:mb-10">
              <div className="text-xs tracking-[0.35em] text-primary mb-4">{hero.kicker}</div>
              <p className="max-w-2xl mx-auto mb-6 md:mb-12 md:text-lg text-muted-foreground leading-relaxed">{hero.subtitle}</p>
              <h2 className="font-display text-4xl md:text-5xl">أرقام تحكي قصتنا</h2>
            </div>
          </Reveal>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-x-6 gap-y-5 md:gap-8">
            {stats.map((s, i) => (
              <Reveal key={i} delay={i * 80}>
                <div className="group">
                  <div className="font-display text-4xl md:text-6xl text-primary"><CountUp value={s.value} /></div>
                  <div className="mt-1 md:mt-2 font-display text-xl md:text-2xl text-foreground">{s.label}</div>
                  {s.hint && (
                    <div className="mt-1.5 text-xs text-muted-foreground leading-relaxed">{s.hint}</div>
                  )}
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* SERVICES PREVIEW */}
      <section className="pt-12 pb-4 md:py-28 px-6 lg:px-10">
        <div className="max-w-[1600px] mx-auto">
          <Reveal>
            <SectionHead title="خدماتنا" to="/services" link="كل الخدمات" />
          </Reveal>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-px bg-border rounded-3xl overflow-hidden">
            {services.map((s, i) => (
              <Reveal key={s.title} delay={i * 60}>
                <div className="grain-card group h-full bg-surface px-5 py-1 md:p-8 hover:bg-surface-elevated transition-all duration-500">
                  <Fold
                    titleClassName="font-display text-2xl md:text-3xl text-foreground"
                    title={
                      <>
                        <span className="md:block md:mb-4 w-8 md:w-auto text-2xl md:text-5xl leading-none text-primary/60 md:text-primary/40 group-hover:text-primary transition-colors">
                          {String(i + 1).padStart(2, "0")}
                        </span>
                        {s.title}
                      </>
                    }
                  >
                    <p className="md:mt-3 text-sm text-muted-foreground leading-relaxed">{s.desc}</p>
                  </Fold>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* FEATURED WORK */}
      <section className="py-10 md:py-20 px-3 sm:px-6 lg:px-10">
        <div className="max-w-[1600px] mx-auto">
          <SectionHead title="من أعمالنا" to="/portfolio" link="كل الأعمال" />
          {banner && <WorkTile work={banner} banner />}
          <div className="h-[10px] lg:h-3" />
          <WorkWall works={wall} home phoneLimit={4} />
          <a
            href={showreelUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="مشاهدة الشوريل على يوتيوب"
            className="group mt-6 mx-3 sm:mx-0 flex items-center gap-4 border-y border-border py-4 hover:border-primary/60 transition-colors"
          >
            <span className="shrink-0 w-11 h-11 rounded-full bg-primary/15 text-primary flex items-center justify-center group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
              <Play size={16} />
            </span>
            <span>
              <span className="block font-display text-2xl text-foreground">شوريل 2025</span>
              <span className="block text-sm text-muted-foreground">آخر أعمال فَيّ، مجموعة مختارة من المشاريع.</span>
            </span>
          </a>
        </div>
      </section>

      {/* CLIENTS (Temporarily Hidden) 
      <section className="py-24 px-6 lg:px-10">
        <div className="max-w-[1600px] mx-auto">
          <Reveal>
            <div className="text-center mb-12">
              <div className="text-xs tracking-[0.35em] text-primary mb-3">— TRUSTED BY</div>
              <h2 className="font-display text-3xl md:text-5xl text-foreground">شركاء النجاح</h2>
              <p className="mt-3 text-sm text-muted-foreground">علامات تجارية ومؤسسات وثقت فينا</p>
            </div>
          </Reveal>

          <div className="marquee mb-12">
            <div className="marquee-track">
              {[...clients, ...clients].map((c, i) => (
                <div key={i} className="shrink-0 w-32 h-16 flex items-center justify-center opacity-60 hover:opacity-100 transition-opacity">
                  <img src={c.image} alt={c.name} loading="lazy" className="max-h-full max-w-full object-contain" />
                </div>
              ))}
            </div>
          </div>

        </div>
      </section>
      */}

      {/* CTA */}
      <section className="eclipse relative overflow-hidden min-h-[max(31rem,74svh)] lg:min-h-[min(100svh,56vw)] flex lg:items-center md:mt-12">
        <div className="stock" />
        <div className="relative w-full max-w-[1600px] mx-auto px-6 lg:px-16 py-16">
          <Reveal>
            <Sign className="sign-hero" parts={[{ text: "لديك فكرة؟" }, { text: "لنحوّلها لفيلم", accent: true, br: true }]} />
            <p className="font-display text-2xl lg:text-4xl mt-6 mb-2">احكيلنا الفكرة، والباقي على الكاميرا</p>
            <p className="mb-7 text-foreground/85">تواصل معنا اليوم ولنبدأ رحلة إنتاج مشروعك السينمائي.</p>
            <Link to="/contact" className="plaque plaque-orange">ابدأ المحادثة</Link>
          </Reveal>
        </div>
      </section>

      <SiteFooter flush />
    </div>
  );
}
