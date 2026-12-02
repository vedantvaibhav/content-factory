import { cacheLife } from "next/cache";
import { siteConfig } from "@/config/site";
import { Logo } from "@/components/logo";

async function currentYear() {
  "use cache";
  cacheLife("days");
  return new Date().getFullYear();
}

export async function SiteFooter() {
  const year = await currentYear();
  return (
    <footer className="border-t border-line bg-ink">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-[1.4fr_1fr]">
        <div>
          <Logo />
          <p className="mt-4 max-w-sm text-muted">{siteConfig.tagline}</p>
        </div>
        <nav className="grid grid-cols-2 gap-3 text-sm text-muted">
          {siteConfig.nav.map((item) => (
            <a key={item.href} href={item.href} className="hover:text-cream">
              {item.label}
            </a>
          ))}
          <a href={siteConfig.cta.href} className="hover:text-cream">
            Contact
          </a>
        </nav>
      </div>
      <div className="border-t border-line">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-4 px-4 py-6 text-sm sm:flex-row sm:items-center sm:px-6">
          <span className="text-muted">
            © {year} {siteConfig.name}
          </span>
          <a
            href={siteConfig.parent.href}
            className="group inline-flex items-center gap-2 rounded-full border border-line px-4 py-2 transition-colors hover:border-cream/40"
          >
            <span className="text-muted">Powered by</span>
            <span className="font-semibold tracking-tight text-cream">
              {siteConfig.parent.name}
            </span>
            <span
              aria-hidden="true"
              className="transition-transform group-hover:translate-x-0.5"
            >
              →
            </span>
          </a>
        </div>
      </div>
    </footer>
  );
}
