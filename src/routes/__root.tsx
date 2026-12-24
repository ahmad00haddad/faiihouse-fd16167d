import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  HeadContent,
  Scripts,
  type ErrorComponentProps,
} from "@tanstack/react-router";

import SmoothScroll from "@/components/SmoothScroll";
import PageTransition from "@/components/PageTransition";
import MagneticCursor from "@/components/MagneticCursor";
import { defaultContent } from "@/data/site";
import { loadInitialSiteContent } from "@/hooks/use-site-content";
import { SITE_URL, businessRef, businessSchema, jsonLd, pageMeta } from "@/lib/seo";
import appCss from "../styles.css?url";

function NotFoundComponent() {
  return (
    <div className="relative flex min-h-screen items-center justify-center bg-background px-4 overflow-hidden grain vignette">
      {/* film strips */}
      <div className="absolute top-0 inset-x-0 h-3 film-strip opacity-60" />
      <div className="absolute bottom-0 inset-x-0 h-3 film-strip opacity-60" />
      {/* glow */}
      <div className="absolute -top-32 left-1/2 -translate-x-1/2 w-[40rem] h-[40rem] bg-primary/10 blur-3xl rounded-full pointer-events-none" />

      <div className="relative max-w-xl text-center">
        <div className="inline-flex items-center gap-3 text-xs tracking-[0.4em] text-primary mb-6">
          <span className="w-8 h-px bg-primary" /> SCENE MISSING <span className="w-8 h-px bg-primary" />
        </div>
        <h1 className="font-display text-[7rem] md:text-[10rem] leading-none text-primary drop-shadow-[0_0_30px_rgba(255,255,255,0.05)]">
          404
        </h1>
        <h2 className="mt-2 font-display text-2xl md:text-3xl text-foreground">
          هذا المشهد لم يُصوَّر بعد.
        </h2>
        <p className="mt-4 text-sm text-muted-foreground max-w-md mx-auto leading-relaxed">
          يبدو أن اللقطة التي تبحث عنها خرجت من الكادر. لنعد إلى البداية ونلتقط مشهداً جديداً.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link to="/" className="plaque plaque-orange">
            العودة للرئيسية
          </Link>
          <Link to="/portfolio" className="plaque plaque-line">
            تصفّح أعمالنا
          </Link>
        </div>
        <div className="mt-12 text-[10px] tracking-[0.5em] text-muted-foreground/60">
          FAII HOUSE · TAKE 404
        </div>
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: ErrorComponentProps) {
  console.error(error);
  const router = useRouter();
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-xl text-foreground">حدث خطأ ما</h1>
        <p className="mt-2 text-sm text-muted-foreground">حاول إعادة التحميل أو ارجع للرئيسية.</p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <button onClick={() => { router.invalidate(); reset(); }} className="plaque plaque-orange">
            إعادة المحاولة
          </button>
          <a href="/" className="rounded-full border border-border px-5 py-2.5 text-sm text-foreground">الرئيسية</a>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  loader: async () => ({ content: await loadInitialSiteContent() }),
  staleTime: Infinity,
  head: ({ loaderData }) => {
    const base = pageMeta({
      path: "/",
      title: "Faii House | فَيّ هاوس — إنتاج سينمائي في الأردن",
      description:
        "فَيّ هاوس فريق إنتاج سينمائي من إربد، الأردن: تصوير فيديو، إخراج، إدارة تصوير، إعلانات، وثائقيات، مونتاج وتلوين.",
    });
    return {
      meta: [
        { charSet: "utf-8" },
        { name: "viewport", content: "width=device-width, initial-scale=1" },
        // og:url and canonical belong to each page, so they are not set here.
        ...base.meta.filter((m) => !("property" in m && m.property === "og:url")),
        { name: "author", content: "Faii House" },
        { name: "theme-color", content: "#110C08" },
        { name: "apple-mobile-web-app-title", content: "فَيّ هاوس" },
        { property: "og:type", content: "website" },
        { property: "og:site_name", content: "Faii House" },
        { property: "og:locale", content: "ar_JO" },
        { name: "twitter:card", content: "summary_large_image" },
      ],
      links: [
        { rel: "stylesheet", href: appCss },
        { rel: "preload", as: "font", type: "font/woff2", href: "/fonts/SFMada-ar.woff2", crossOrigin: "anonymous" as const },
        { rel: "icon", href: "/favicon.ico" },
        { rel: "manifest", href: "/manifest.json" },
        { rel: "apple-touch-icon", href: "/icons/apple-touch-icon.png" },
      ],
      scripts: [
        jsonLd({
          "@graph": [
            businessSchema(loaderData?.content ?? defaultContent),
            {
              "@type": "WebSite",
              "@id": `${SITE_URL}/#website`,
              url: `${SITE_URL}/`,
              name: "Faii House",
              alternateName: "فَيّ هاوس",
              inLanguage: "ar",
              publisher: businessRef,
            },
          ],
        }),
      ],
    };
  },
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ar" dir="rtl">
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

import { Toaster } from "sonner";

function RootComponent() {
  const { queryClient } = Route.useRouteContext();
  return (
    <QueryClientProvider client={queryClient}>
      <SmoothScroll />
      <MagneticCursor />
      <PageTransition />
      <div aria-hidden="true" className="film-grain" />
      <Outlet />
      <Toaster position="bottom-left" richColors dir="rtl" theme="dark" />
    </QueryClientProvider>
  );
}
