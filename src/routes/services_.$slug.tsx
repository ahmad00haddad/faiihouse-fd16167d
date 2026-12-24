import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import Fold from "@/components/Fold";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import Reveal from "@/components/Reveal";
import LazyImage from "@/components/LazyImage";
import { useSiteContent } from "@/hooks/use-site-content";
import { servicePages } from "@/data/service-pages";
import { absoluteUrl, breadcrumbSchema, businessRef, jsonLd, pageMeta } from "@/lib/seo";

export const Route = createFileRoute("/services_/$slug")({
  loader: ({ params }) => {
    const page = servicePages.find((p) => p.slug === params.slug);
    if (!page) throw notFound();
    return page;
  },
  head: ({ loaderData: page }) => {
    if (!page) return {};
    const path = `/services/${page.slug}`;
    return {
      ...pageMeta({ path, title: page.title, description: page.description }),
      scripts: [
        jsonLd({
          "@graph": [
            {
              "@type": "Service",
              "@id": `${absoluteUrl(path)}#service`,
              name: page.nav,
              serviceType: page.schemaType,
              description: page.description,
              url: absoluteUrl(path),
              provider: businessRef,
              areaServed: { "@type": "Country", name: "Jordan" },
            },
            {
              "@type": "FAQPage",
              mainEntity: page.faq.map((f) => ({
                "@type": "Question",
                name: f.q,
                acceptedAnswer: { "@type": "Answer", text: f.a },
              })),
            },
            breadcrumbSchema([
              { name: "الرئيسية", path: "/" },
              { name: "خدماتنا", path: "/services" },
              { name: page.nav, path },
            ]),
          ],
        }),
      ],
    };
  },
  component: ServiceDetailPage,
});

function ServiceDetailPage() {
  const page = Route.useLoaderData();
  const { portfolio } = useSiteContent();
  const works = page.works
    .map((id) => portfolio.find((p) => p.behance?.includes(`/gallery/${id}/`)))
    .filter((p) => p !== undefined);

  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />

      <section className="pt-28 md:pt-40 pb-10 md:pb-16 px-6 lg:px-10">
        <div className="max-w-5xl mx-auto">
          <nav aria-label="مسار الصفحة" className="text-sm text-muted-foreground mb-6">
            <Link to="/services" className="hover:text-primary transition-colors">خدماتنا</Link> / {page.nav}
          </nav>
          <h1 className="font-display text-4xl md:text-7xl text-foreground leading-tight text-balance">
            {page.h1} <span className="text-primary">{page.h1Highlight}</span>
          </h1>
          <p className="mt-5 md:mt-8 text-lg text-muted-foreground leading-relaxed max-w-2xl">{page.intro}</p>
          <div className="mt-6 md:mt-10 flex flex-wrap items-center gap-4">
            <Link to="/contact" className="plaque plaque-orange">
              احكي معنا <ArrowLeft size={18} />
            </Link>
            <a href="/quote-builder/index.html" className="plaque plaque-line">
              احسب التكلفة
            </a>
          </div>
        </div>
      </section>

      <section className="pb-10 md:pb-20 px-6 lg:px-10">
        <div className="max-w-5xl mx-auto grid md:grid-cols-3 gap-2 md:gap-6">
          {page.includes.map((s) => (
            <Reveal key={s.title}>
              <div className="h-full rounded-2xl border border-border bg-surface px-4 py-1 md:p-7">
                <Fold as="h2" title={s.title} titleClassName="text-lg md:text-xl text-foreground">
                  <p className="md:mt-3 text-muted-foreground leading-relaxed">{s.desc}</p>
                </Fold>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {works.length > 0 && (
        <section className="pb-10 md:pb-20 px-6 lg:px-10">
          <div className="max-w-5xl mx-auto">
            <h2 className="font-display text-4xl md:text-5xl text-foreground mb-5 md:mb-8">من أعمالنا</h2>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-2 md:gap-4">
              {works.map((p) => (
                <a
                  key={p.behance}
                  href={p.behance}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group relative block aspect-[4/3] rounded-2xl overflow-hidden bg-surface"
                >
                  <LazyImage src={p.image} alt={`${p.title} — ${page.nav}، فَيّ هاوس`} wrapperClassName="absolute inset-0" className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" />
                  <div className="absolute inset-0 bg-gradient-to-t from-background to-transparent opacity-80" />
                  <h3 className="absolute bottom-0 inset-x-0 p-4 text-foreground">{p.title}</h3>
                </a>
              ))}
            </div>
          </div>
        </section>
      )}

      <section className="py-10 md:py-20 px-6 lg:px-10 border-t border-border">
        <div className="max-w-3xl mx-auto">
          <h2 className="font-display text-4xl md:text-5xl text-foreground mb-4 md:mb-10">أسئلة بتنسأل كثير</h2>
          <div className="md:space-y-8">
            {page.faq.map((f) => (
              <Fold key={f.q} title={f.q} className="max-md:border-b border-border" titleClassName="text-lg text-foreground">
                <p className="md:mt-2 text-muted-foreground leading-relaxed">{f.a}</p>
              </Fold>
            ))}
          </div>
          <p lang="en" dir="ltr" className="mt-8 md:mt-14 text-sm text-muted-foreground leading-relaxed text-left">{page.english}</p>
        </div>
      </section>

      <SiteFooter />
    </div>
  );
}
