// Single source of truth for the public URL and SEO metadata.
// Moving to a custom domain: change SITE_URL here, plus public/robots.txt,
// public/llms.txt and the canonical tag in public/quote-builder/index.html.
import type { SiteContent } from "@/data/site";

export const SITE_URL = "https://faiihouse.lovable.app";
const BUSINESS_ID = `${SITE_URL}/#business`;

const DEFAULT_IMAGE = "/faii/og-image.jpg";

export const absoluteUrl = (path: string) =>
  /^https?:\/\//.test(path) ? path : `${SITE_URL}${path.startsWith("/") ? "" : "/"}${path}`;

export function pageMeta({ path, title, description }: { path: string; title: string; description: string }) {
  return {
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:url", content: absoluteUrl(path) },
      { property: "og:image", content: absoluteUrl(DEFAULT_IMAGE) },
      { property: "og:image:width", content: "1200" },
      { property: "og:image:height", content: "630" },
      { name: "twitter:title", content: title },
      { name: "twitter:description", content: description },
      { name: "twitter:image", content: absoluteUrl(DEFAULT_IMAGE) },
    ],
    links: [{ rel: "canonical", href: absoluteUrl(path) }],
  };
}

export function jsonLd(data: Record<string, unknown>) {
  return {
    type: "application/ld+json",
    // Escape "<" so content edited in the admin can never close the script tag.
    children: JSON.stringify({ "@context": "https://schema.org", ...data }).replace(/</g, "\\u003c"),
  };
}

export function businessSchema(content: SiteContent) {
  const { contact } = content;
  return {
    "@type": "ProfessionalService",
    "@id": BUSINESS_ID,
    name: "Faii House",
    alternateName: ["فَيّ هاوس", "في هاوس", "FaiiHouse"],
    description:
      "فريق إنتاج سينمائي من إربد، الأردن: تصوير فيديو، إخراج، إدارة تصوير، إعلانات، وثائقيات، مونتاج وتلوين سينمائي.",
    url: `${SITE_URL}/`,
    logo: absoluteUrl("/faii/logo-circle.webp"),
    image: absoluteUrl("/faii/slide1.webp"),
    telephone: contact.phone,
    email: contact.email,
    address: { "@type": "PostalAddress", addressLocality: "Irbid", addressCountry: "JO" },
    areaServed: { "@type": "Country", name: "Jordan" },
    founder: {
      "@type": "Person",
      name: "Ahmad Haddad",
      alternateName: "أحمد حداد",
      jobTitle: "Director of Photography, Director",
      url: "https://ahmadhaddad.lovable.app",
      sameAs: [
        "https://www.instagram.com/ahmad00haddad",
        "https://www.linkedin.com/in/ahmad00haddad",
        "https://www.behance.net/ahmad00haddad",
        "https://www.youtube.com/@ahmad00haddad",
      ],
    },
    knowsLanguage: ["ar", "en"],
    sameAs: [contact.instagram, contact.facebook, contact.linkedin, contact.behance].filter(Boolean),
  };
}

export const businessRef = { "@id": BUSINESS_ID };

export function breadcrumbSchema(items: { name: string; path: string }[]) {
  return {
    "@type": "BreadcrumbList",
    itemListElement: items.map((it, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: it.name,
      item: absoluteUrl(it.path),
    })),
  };
}
