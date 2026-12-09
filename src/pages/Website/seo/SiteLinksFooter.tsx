import { Link } from "react-router-dom";
import ShivAiLogo from "../../../resources/images/ShivaiLogo.svg";
import { LEGAL_PATHS } from "../../../legal/company";
import { DIGITAL_CARD_HOME } from "../../digitalCardRoutes";
import { SEO_PAGES } from "./seoPageRoutes";

/**
 * Light footer for the product and comparison pages (and the card page). Its link directory is
 * deliberate: every SEO page links to every other one, which is how Google finds and ranks them.
 */
const COLUMNS: { title: string; links: { label: string; href: string }[] }[] = [
  {
    title: "Product",
    links: [
      { label: "Home", href: "/" },
      { label: "Pricing", href: "/pricing/" },
      { label: "Solutions", href: "/solutions/" },
      { label: "Digital Business Card", href: `${DIGITAL_CARD_HOME}/` },
      { label: "FAQ", href: "/faq/" },
    ],
  },
  {
    title: "Features",
    links: SEO_PAGES.filter((p) => p.group === "feature").map((p) => ({ label: p.label, href: `${p.path}/` })),
  },
  {
    title: "Compare",
    links: SEO_PAGES.filter((p) => p.group === "compare").map((p) => ({ label: p.label, href: `${p.path}/` })),
  },
  {
    title: "Legal",
    links: [
      { label: "Privacy", href: LEGAL_PATHS.privacy },
      { label: "Terms", href: LEGAL_PATHS.terms },
      { label: "Cookies", href: LEGAL_PATHS.cookies },
    ],
  },
];

export default function SiteLinksFooter() {
  return (
    <footer className="border-t border-slate-200 bg-white">
      <div className="max-w-6xl mx-auto px-6 sm:px-8 py-12 sm:py-14">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-x-6 gap-y-9">
          {COLUMNS.map((col) => (
            <nav key={col.title} aria-label={col.title}>
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-slate-400">{col.title}</p>
              <ul className="mt-4 space-y-2.5">
                {col.links.map((l) => (
                  <li key={l.href}>
                    <Link to={l.href} className="text-sm text-slate-600 hover:text-slate-900 transition-colors">
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>
        <div className="mt-12 pt-8 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-4">
          <Link to="/" className="flex items-center gap-2" aria-label="ShivAI home">
            <img src={ShivAiLogo} alt="ShivAI" className="h-6 w-auto" />
          </Link>
          <p className="text-xs text-slate-400">© {new Date().getFullYear()} ShivAI. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}
