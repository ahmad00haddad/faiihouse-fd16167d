import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { Facebook, Instagram, Linkedin, Mail, MapPin, Phone } from "lucide-react";
const logo = "/faii/logo-sign.svg";
import { useSiteContent } from "@/hooks/use-site-content";
import Fold from "@/components/Fold";
import { isInstalledApp } from "@/lib/push-client";
import { servicePages } from "@/data/service-pages";

export default function SiteFooter({ flush = false }: { flush?: boolean }) {
  const { contact } = useSiteContent();
  // The installed app has no address bar, so the team needs a way into the admin.
  const [inApp, setInApp] = useState(false);
  useEffect(() => setInApp(isInstalledApp()), []);
  return (
    <footer
      className={`relative border-t border-border bg-surface/40 ${flush ? "" : "mt-14 md:mt-32"}`}
    >
      <div className="absolute inset-x-0 -top-px h-px bg-gradient-to-l from-transparent via-primary/50 to-transparent" />
      <div className="max-w-7xl mx-auto px-6 lg:px-10 py-10 md:py-16 grid md:gap-10 md:grid-cols-5">
        <div className="md:col-span-2 max-md:mb-6">
          <img src={logo} alt="Faii House" className="h-16 w-auto mb-5" />
          <p className="text-muted-foreground max-w-md leading-relaxed max-md:text-sm">
            فَيّ هاوس — شركة إنتاج سينمائي من إربد. فريق وأصدقاء من الشباب، نُترجم الأفكار إلى صور
            تتنفّس من الأردن إلى العالم.
          </p>
          <div className="flex gap-3 mt-4 md:mt-6">
            {[
              { Icon: Instagram, href: contact.instagram },
              { Icon: Facebook, href: contact.facebook },
              { Icon: Linkedin, href: contact.linkedin },
            ].map(({ Icon, href }, i) => (
              <a
                key={i}
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                className="w-10 h-10 rounded-full border border-border flex items-center justify-center text-foreground/70 hover:text-primary hover:border-primary transition-all"
              >
                <Icon size={16} />
              </a>
            ))}
          </div>
        </div>

        <Fold
          title="روابط"
          as="h4"
          className="max-md:border-b border-border"
          titleClassName="font-display text-2xl text-primary md:mb-3"
        >
          <ul className="space-y-2 text-muted-foreground">
            <li>
              <Link to="/about" className="hover:text-primary transition-colors">
                عن فَيّ
              </Link>
            </li>
            <li>
              <Link to="/services" className="hover:text-primary transition-colors">
                خدماتنا
              </Link>
            </li>
            <li>
              <Link to="/portfolio" className="hover:text-primary transition-colors">
                أعمالنا
              </Link>
            </li>
            <li>
              <Link to="/jobs" className="hover:text-primary transition-colors">
                انضم لنا
              </Link>
            </li>
          </ul>
        </Fold>

        <Fold
          title="خدمات"
          as="h4"
          className="max-md:border-b border-border"
          titleClassName="font-display text-2xl text-primary md:mb-3"
        >
          <ul className="space-y-2 text-muted-foreground">
            {servicePages.map((p) => (
              <li key={p.slug}>
                <Link
                  to="/services/$slug"
                  params={{ slug: p.slug }}
                  className="hover:text-primary transition-colors"
                >
                  {p.nav}
                </Link>
              </li>
            ))}
          </ul>
        </Fold>

        <Fold
          title="تواصل"
          as="h4"
          className="max-md:border-b border-border"
          titleClassName="font-display text-2xl text-primary md:mb-3"
        >
          <ul className="space-y-3 text-muted-foreground text-sm">
            <li className="flex items-center gap-2">
              <MapPin size={14} className="text-primary" /> {contact.address}
            </li>
            <li className="flex flex-col gap-1 items-start">
              <div className="flex items-center gap-2" dir="ltr">
                <Phone size={14} className="text-primary" /> {contact.phone}
              </div>
              {contact.phone2 && (
                <div className="flex items-center gap-2" dir="ltr">
                  <Phone size={14} className="text-primary opacity-0" /> {contact.phone2}
                </div>
              )}
            </li>
            <li className="flex items-center gap-2">
              <Mail size={14} className="text-primary" /> {contact.email}
            </li>
          </ul>
        </Fold>
      </div>

      <div className="border-t border-border">
        <div className="max-w-7xl mx-auto px-6 lg:px-10 py-4 md:py-5 flex flex-col md:flex-row items-center justify-between gap-1 md:gap-4 text-xs text-muted-foreground text-center md:text-right">
          <p>© {new Date().getFullYear()} Faii House — جميع الحقوق محفوظة</p>
          <p className="tracking-[0.2em] hidden lg:block opacity-60">CINEMA · STORY · CRAFT</p>
          <p>
            تم تصميمه بواسطة:{" "}
            <a
              href="https://haddad-dev.lovable.app/"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-primary transition-colors font-medium"
            >
              أحمد حداد
            </a>
          </p>
          {inApp && (
            <Link to="/admin" className="px-4 py-3 hover:text-primary transition-colors">
              الإدارة
            </Link>
          )}
        </div>
      </div>
    </footer>
  );
}
