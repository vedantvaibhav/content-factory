import Link from "next/link";
import { FootSnap } from "@/components/site/foot-snap";
import { brand, caseStudies, contact, footer, nav, services } from "@/content/crafeed/site";

/**
 * Content Factory's footer move: it waits under the page and is uncovered at the end of the scroll
 * (FootSnap settles it open or shut). A blue-gradient sitemap, then a bottom strip in the same blue
 * with the reversed Crafeed logo, the copyright and the legal links.
 */
export function CrFooter() {
  return (
    <div data-foot className="cr-foot">
      <FootSnap />
      <footer className="cr-footer">
        <div className="cr-wrap">
          <div className="cr-footer__top">
            <div className="cr-footer__intro">
              <p className="cr-footer__lede">Performance marketing, creative and Shopify, under one roof.</p>
              <p className="cr-footer__labsline">
                Crafeed is part of <a href="https://shopos.ai">shopOS Labs</a>.
              </p>
            </div>
            <div className="cr-footer__grid">
              <div>
                <h5>{services.title}</h5>
                <ul>{services.items.map((s) => <li key={s.slug}><Link href={`/crafeed/services#${s.slug}`}>{s.title}</Link></li>)}</ul>
              </div>
              <div>
                <h5>Case studies</h5>
                <ul>{caseStudies.map((c) => <li key={c.slug}><Link href={`/crafeed/work/${c.slug}`}>{c.client}</Link></li>)}</ul>
              </div>
              <div>
                <h5>Company</h5>
                <ul>
                  {nav.map((n) => <li key={n.href}><Link href={n.href}>{n.label}</Link></li>)}
                  <li><Link href="/crafeed/contact">Contact</Link></li>
                  <li><a href={contact.phone.href}>{contact.phone.label}</a></li>
                </ul>
              </div>
              <div>
                <h5>Offices</h5>
                <ul>{contact.offices.map((o) => <li key={o.city}>{o.city}</li>)}</ul>
              </div>
            </div>
          </div>
        </div>
      </footer>
      <div className="cr-footbar">
        <div className="cr-wrap cr-footbar__in">
          <Link href="/crafeed" className="cr-footbar__logo" aria-label={`${brand.name} home`}>
            {/* eslint-disable-next-line @next/next/no-img-element -- reversed lockup: chevron in its own blue, wordmark in white */}
            <img src="/crafeed/logo-reversed.png" alt={brand.name} width={126} height={22} />
          </Link>
          <span>{footer.copyright}</span>
          <nav className="cr-footbar__links" aria-label="Legal">
            {footer.quickLinks.slice(2).map((l) => <Link key={l.href} href={l.href}>{l.label}</Link>)}
          </nav>
        </div>
      </div>
    </div>
  );
}
