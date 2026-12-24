import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import Reveal from "@/components/Reveal";
import WorkWall from "@/components/WorkWall";
import type { PortCategory, SiteContent } from "@/data/site";
import { absoluteUrl, jsonLd, pageMeta } from "@/lib/seo";
import { useSiteContent } from "@/hooks/use-site-content";

const genres = { film: "فيلم قصير", documentary: "وثائقي", ads: "إعلان" } as const;

export const Route = createFileRoute("/portfolio")({
  component: PortfolioPage,
  head: ({ matches }) => {
    const root = matches[0]; // root route, loads the site content
    const works = (root?.loaderData as { content?: SiteContent } | undefined)?.content?.portfolio ?? [];
    return {
      ...pageMeta({
        path: "/portfolio",
        title: "أعمالنا: إعلانات، أفلام ووثائقيات من الأردن | Faii House",
        description:
          "معرض أعمال فَيّ هاوس: أفلام قصيرة، وثائقيات، وإعلانات لعلامات تجارية ومؤسسات في الأردن.",
      }),
      scripts: works.length
        ? [
            jsonLd({
              "@type": "ItemList",
              name: "أعمال فَيّ هاوس",
              itemListElement: works.map((p, i) => ({
                "@type": "ListItem",
                position: i + 1,
                item: {
                  "@type": "CreativeWork",
                  name: p.title,
                  genre: genres[p.category],
                  image: absoluteUrl(p.image),
                  url: p.behance || "https://www.behance.net/faiihouse",
                },
              })),
            }),
          ]
        : [],
    };
  },
});

const filters: { id: PortCategory; label: string }[] = [
  { id: "all", label: "الكل" },
  { id: "film", label: "أفلام قصيرة" },
  { id: "documentary", label: "وثائقيات" },
  { id: "ads", label: "إعلانات" },
];

function PortfolioPage() {
  const { portfolio } = useSiteContent();
  const [active, setActive] = useState<PortCategory>("all");
  
  const items = useMemo(() => {
    const arr = [...portfolio];
    return active === "all" ? arr : arr.filter((p) => p.category === active);
  }, [active, portfolio]);

  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />

      <section className="pt-28 md:pt-40 pb-6 md:pb-12 px-6 lg:px-10">
        <div className="max-w-7xl mx-auto">
          <Reveal>
            <div className="text-xs tracking-[0.35em] text-primary mb-4">— PORTFOLIO</div>
            <h1 className="font-display text-5xl md:text-7xl text-foreground leading-tight text-balance">
              قصص <span className="text-primary">صنعناها</span> بكاميراتنا.
            </h1>
            <p className="mt-4 text-muted-foreground max-w-2xl">
              اضغط على أي مشروع لمشاهدة تفاصيله الكاملة على Behance.
            </p>
          </Reveal>

          <Reveal delay={120}>
            <div className="mt-6 md:mt-12 flex flex-wrap gap-2">
              {filters.map((f) => (
                <button
                  key={f.id}
                  onClick={() => setActive(f.id)}
                  aria-pressed={active === f.id}
                  className={`plaque plaque-small ${
                    active === f.id
                      ? "plaque-orange"
                      : "text-foreground hover:text-primary"
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </Reveal>
        </div>
      </section>

      <section className="pb-6 md:pb-24 px-3 sm:px-6 lg:px-10">
        <div className="max-w-[1600px] mx-auto">
          <WorkWall key={active} works={items} phoneLimit={8} />
        </div>
      </section>

      <SiteFooter />
    </div>
  );
}
