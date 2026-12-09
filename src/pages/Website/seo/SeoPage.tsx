import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { ArrowRight, Check, ChevronDown, Minus } from "lucide-react";
import SEO, { canonicalUrl } from "../../../components/SEO";
import AuthModel from "../../../components/AuthModel";
import Navbar from "../Navbar";
import { useInlineAuth } from "../../../hooks/useInlineAuth";
import { getHomeRoute } from "../../../utils/homeRoute";
import { DIGITAL_CARD_HOME } from "../../digitalCardRoutes";
import SiteLinksFooter from "./SiteLinksFooter";
import { COMPARE_HUB, SEO_PAGES, seoPage, type SeoPageMeta } from "./seoPageRoutes";
import { COMPARE_REVIEWED, SEO_CONTENT, type Comparison, type Faq, type SeoPageContent } from "./seoPageContent";
import "../../../ClientDashboard/apps/DigitalCard/digitalCard.css";

/*
 * One template for every feature and comparison page. Same design language as the Digital
 * Business Card page: white and warm-grey bands, slate type, dark pill buttons, step cards.
 */

const SECTION_Y = "py-12 sm:py-16";
const btnPrimary =
  "cta-glow inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-full bg-slate-900 text-white text-sm font-semibold hover:bg-slate-800 active:scale-[0.99] transition";
const btnSecondary =
  "inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full border border-slate-300 bg-white/70 text-sm font-semibold text-slate-900 hover:bg-white transition";
const card =
  "rounded-2xl border border-slate-200 bg-white shadow-[0_1px_2px_rgba(15,23,42,0.04)] transition hover:border-slate-300 hover:shadow-[0_8px_24px_-12px_rgba(15,23,42,0.18)]";

const EXTRA_LABELS: Record<string, string> = {
  "/pricing": "Pricing",
  [`${DIGITAL_CARD_HOME}/`]: "Digital Business Card",
};
const EXTRA_BLURBS: Record<string, string> = {
  "/pricing": "Plans that scale with your calls, AI employees and integrations.",
  [`${DIGITAL_CARD_HOME}/`]: "A free digital business card with a QR code and a built-in AI Manager.",
};

function Eyebrow({ children, tone = "light" }: { children: React.ReactNode; tone?: "light" | "dark" }) {
  return (
    <span className={`inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.12em] ${tone === "dark" ? "text-slate-400" : "text-slate-500"}`}>
      {children}
    </span>
  );
}

function SectionHead({ eyebrow, title, intro }: { eyebrow: string; title: string; intro?: string }) {
  return (
    <div className="text-center max-w-2xl mx-auto">
      <Eyebrow>{eyebrow}</Eyebrow>
      <h2 className="mt-2 text-3xl sm:text-4xl font-semibold tracking-tight text-slate-900 text-balance">{title}</h2>
      {intro && <p className="mt-4 text-base sm:text-lg text-slate-600 text-balance">{intro}</p>}
    </div>
  );
}

function FaqItem({ q, a }: Faq) {
  const [open, setOpen] = useState(false);
  return (
    <div className="border-b border-slate-200 py-4">
      <button type="button" onClick={() => setOpen((v) => !v)} className="w-full flex items-center justify-between gap-4 text-left" aria-expanded={open}>
        <span className="text-sm sm:text-base font-semibold text-slate-900">{q}</span>
        <ChevronDown className={`w-5 h-5 text-slate-400 flex-none transition-transform ${open ? "rotate-180" : ""}`} />
      </button>
      {/* Always rendered (hidden when closed) so search engines and AI answers can read every answer. */}
      <p hidden={!open} className="mt-2.5 text-sm text-slate-600 leading-relaxed pr-8">
        {a}
      </p>
    </div>
  );
}

function Breadcrumbs({ meta }: { meta: SeoPageMeta }) {
  const parent = meta.group === "compare" && meta.path !== COMPARE_HUB ? seoPage(COMPARE_HUB) : undefined;
  return (
    <nav aria-label="Breadcrumb" className="text-xs text-slate-400">
      <ol className="flex flex-wrap items-center gap-1.5">
        <li>
          <Link to="/" className="hover:text-slate-700 transition-colors">Home</Link>
        </li>
        {parent && (
          <>
            <li aria-hidden="true">/</li>
            <li>
              <Link to={`${parent.path}/`} className="hover:text-slate-700 transition-colors">Compare</Link>
            </li>
          </>
        )}
        <li aria-hidden="true">/</li>
        <li className="text-slate-600" aria-current="page">{meta.label}</li>
      </ol>
    </nav>
  );
}

function ComparisonTable({ c }: { c: Comparison }) {
  return (
    <div className="mt-10 sm:mt-12 rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
      <div role="table" aria-label={`${c.ourLabel} compared with ${c.otherLabel}`}>
        <div role="row" className="grid grid-cols-2 sm:grid-cols-[1.1fr_1fr_1fr] bg-slate-50 border-b border-slate-200 text-xs font-semibold uppercase tracking-[0.1em]">
          <span role="columnheader" className="hidden sm:block px-5 py-4 text-slate-400">Feature</span>
          <span role="columnheader" className="px-4 sm:px-5 py-4 text-slate-900 bg-slate-100/70">{c.ourLabel}</span>
          <span role="columnheader" className="px-4 sm:px-5 py-4 text-slate-500">{c.otherLabel}</span>
        </div>
        {c.rows.map((r) => (
          <div role="row" key={r.label} className="grid grid-cols-2 sm:grid-cols-[1.1fr_1fr_1fr] border-b border-slate-100 last:border-b-0">
            <span role="rowheader" className="col-span-2 sm:col-span-1 px-4 sm:px-5 pt-4 sm:py-4 text-sm font-semibold text-slate-900">
              {r.label}
            </span>
            <span role="cell" className="px-4 sm:px-5 py-3 sm:py-4 text-sm text-slate-900 bg-slate-50/60 sm:bg-slate-50/80">{r.ours}</span>
            <span role="cell" className="px-4 sm:px-5 py-3 sm:py-4 text-sm text-slate-600">{r.other}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function ComparisonVerdict({ c }: { c: Comparison }) {
  return (
    <>
      <div className="mt-6 grid md:grid-cols-2 gap-4 sm:gap-5 text-left">
        <div className="rounded-2xl bg-slate-950 text-white p-6 sm:p-8">
          <p className="text-lg font-semibold">{c.chooseOursTitle}</p>
          <ul className="mt-5 space-y-3">
            {c.chooseOurs.map((t) => (
              <li key={t} className="flex items-start gap-2.5 text-sm text-slate-200 leading-relaxed">
                <Check className="w-4 h-4 mt-0.5 flex-none text-emerald-400" /> {t}
              </li>
            ))}
          </ul>
        </div>
        <div className={`${card} p-6 sm:p-8`}>
          <p className="text-lg font-semibold text-slate-900">{c.chooseOtherTitle}</p>
          <ul className="mt-5 space-y-3">
            {c.chooseOther.map((t) => (
              <li key={t} className="flex items-start gap-2.5 text-sm text-slate-600 leading-relaxed">
                <Minus className="w-4 h-4 mt-0.5 flex-none text-slate-400" /> {t}
              </li>
            ))}
          </ul>
        </div>
      </div>
      <div className="mt-10 max-w-3xl mx-auto text-center">
        <Eyebrow>Our take</Eyebrow>
        <p className="mt-3 text-lg sm:text-xl font-medium tracking-tight text-slate-900 text-balance leading-relaxed">{c.verdict}</p>
        {c.isBrand && (
          <p className="mt-6 text-xs text-slate-400 text-balance">
            Information about {c.other} comes from its public website as of {COMPARE_REVIEWED} and may have changed. {c.other} is a trademark of its
            owner. ShivAI is not affiliated with {c.other}.
          </p>
        )}
      </div>
    </>
  );
}

function RelatedLinks({ paths }: { paths: string[] }) {
  const items = paths.map((p) => {
    const meta = seoPage(p);
    return { href: p.endsWith("/") ? p : `${p}/`, label: meta?.label ?? EXTRA_LABELS[p] ?? p, blurb: meta?.description ?? EXTRA_BLURBS[p] ?? "" };
  });
  return (
    <section className={`bg-[#F5F5F2] ${SECTION_Y}`}>
      <div className="max-w-6xl mx-auto px-6 sm:px-8">
        <SectionHead eyebrow="Keep exploring" title="Related from ShivAI." />
        <div className="mt-9 sm:mt-12 grid sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
          {items.map((i) => (
            <Link key={i.href} to={i.href} className={`${card} group p-5 sm:p-6 flex flex-col`}>
              <span className="text-base font-semibold text-slate-900">{i.label}</span>
              <span className="mt-2 text-sm leading-relaxed text-slate-600 line-clamp-3">{i.blurb}</span>
              <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-slate-900">
                Learn more <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
              </span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

function jsonLdFor(meta: SeoPageMeta, content?: SeoPageContent) {
  const url = canonicalUrl(meta.path);
  const crumbs = [{ name: "Home", url: canonicalUrl("/") }];
  if (meta.group === "compare" && meta.path !== COMPARE_HUB) crumbs.push({ name: "Compare", url: canonicalUrl(COMPARE_HUB) });
  crumbs.push({ name: meta.label, url });

  const graph: Record<string, unknown>[] = [
    {
      "@type": "WebPage",
      "@id": `${url}#page`,
      url,
      name: meta.title,
      description: meta.description,
      isPartOf: { "@id": "https://www.callshivai.com/#website" },
      about: { "@id": "https://www.callshivai.com/#app" },
      publisher: { "@id": "https://www.callshivai.com/#org" },
    },
    {
      "@type": "BreadcrumbList",
      itemListElement: crumbs.map((c, i) => ({ "@type": "ListItem", position: i + 1, name: c.name, item: c.url })),
    },
  ];
  if (content?.faqs.length) {
    graph.push({
      "@type": "FAQPage",
      "@id": `${url}#faq`,
      mainEntity: content.faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
    });
  }
  if (meta.path === COMPARE_HUB) {
    graph.push({
      "@type": "ItemList",
      itemListElement: SEO_PAGES.filter((p) => p.group === "compare" && p.path !== COMPARE_HUB).map((p, i) => ({
        "@type": "ListItem",
        position: i + 1,
        name: p.label,
        url: canonicalUrl(p.path),
      })),
    });
  }
  return { "@context": "https://schema.org", "@graph": graph };
}

export default function SeoPage() {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const path = pathname.replace(/\/+$/, "") || "/";
  const meta = seoPage(path);
  const content = SEO_CONTENT[path];
  const auth = useInlineAuth({ googleReturn: "/dashboard", onSuccess: () => navigate(getHomeRoute()) });

  if (!meta) return null;
  const isHub = path === COMPARE_HUB;

  const primary = content?.primary ?? { kind: "signup" as const, label: "Start free trial" };
  const primaryButton = (className = "") =>
    primary.kind === "link" ? (
      <Link to={primary.href} className={`${btnPrimary} ${className}`}>
        {primary.label} <ArrowRight className="w-4 h-4" />
      </Link>
    ) : (
      <button type="button" onClick={() => auth.open("signup")} className={`${btnPrimary} ${className}`}>
        {primary.label} <ArrowRight className="w-4 h-4" />
      </button>
    );
  const secondaryButton = (className = "") =>
    primary.kind === "link" ? (
      <button type="button" onClick={() => auth.open("signin")} className={`${btnSecondary} ${className}`}>
        Sign in
      </button>
    ) : (
      <Link to="/pricing/" className={`${btnSecondary} ${className}`}>
        See pricing
      </Link>
    );

  const pageLinks = [
    content?.benefits && { label: "Features", targetId: "benefits" },
    content?.comparison && { label: "Comparison", targetId: "comparison" },
    content?.steps && { label: "How it works", targetId: "how-it-works" },
    content && { label: "FAQ", targetId: "faq" },
  ].filter(Boolean) as { label: string; targetId: string }[];

  return (
    <div className="min-h-screen bg-white text-slate-900 overflow-x-clip">
      <SEO title={meta.title} description={meta.description} path={meta.path} jsonLd={jsonLdFor(meta, content)} />
      <Navbar setAuthMode={auth.setAuthMode} setShowAuthModal={auth.setShowAuthModal} topBgClass="bg-white" pageLinks={pageLinks} />

      {/* ── Hero ── */}
      <header className="bg-white">
        <div className="max-w-6xl mx-auto px-6 sm:px-8 pt-24 sm:pt-32 lg:pt-36 pb-12 sm:pb-16">
          <Breadcrumbs meta={meta} />
          <div className={`mt-6 grid gap-10 lg:gap-16 items-center ${content ? "lg:grid-cols-[1.35fr_1fr]" : ""}`}>
            <div>
              <Eyebrow>{content?.eyebrow ?? "Compare"}</Eyebrow>
              <h1 className="mt-3 text-[2.15rem] leading-[1.08] sm:text-5xl lg:text-[3.4rem] lg:leading-[1.05] font-semibold tracking-tight text-balance">
                {content?.h1 ?? "How ShivAI compares."}
              </h1>
              <p className="mt-5 text-base sm:text-lg text-slate-600 leading-relaxed max-w-2xl">
                {content?.lead ??
                  "Honest, side-by-side looks at ShivAI and the alternatives: other digital business cards, receptionist services and the traditional front desk. Each page shows where ShivAI fits best, and where another option might suit you better."}
              </p>
              {content && (
                <div className="mt-8 flex flex-col sm:flex-row gap-3">
                  {primaryButton("w-full sm:w-auto")}
                  {secondaryButton("w-full sm:w-auto")}
                </div>
              )}
            </div>
            {content && (
              <dl className="rounded-3xl border border-slate-200 bg-[#FAFAF8] p-2 sm:p-3 grid gap-2">
                {content.highlights.map((h) => (
                  <div key={h.label} className="rounded-2xl bg-white border border-slate-200/70 px-5 py-4 sm:px-6 sm:py-5 flex items-center gap-5">
                    <dt className="text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900 min-w-[4.5rem]">{h.value}</dt>
                    <dd className="text-sm text-slate-600 leading-snug">{h.label}</dd>
                  </div>
                ))}
              </dl>
            )}
          </div>
        </div>
      </header>

      {/* ── Comparisons hub ── */}
      {isHub && (
        <section className={`bg-[#F5F5F2] ${SECTION_Y}`}>
          <div className="max-w-6xl mx-auto px-6 sm:px-8 grid sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-5">
            {SEO_PAGES.filter((p) => p.group === "compare" && p.path !== COMPARE_HUB).map((p) => (
              <Link key={p.path} to={`${p.path}/`} className={`${card} group p-6 flex flex-col`}>
                <span className="text-lg font-semibold text-slate-900">{p.label}</span>
                <span className="mt-2 text-sm leading-relaxed text-slate-600">{p.description}</span>
                <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-slate-900">
                  Read comparison <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
                </span>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* ── Comparison ── */}
      {content?.comparison && (
        <section id="comparison" className={`scroll-mt-16 sm:scroll-mt-20 bg-[#F5F5F2] ${SECTION_Y}`}>
          <div className="max-w-5xl mx-auto px-6 sm:px-8">
            <SectionHead eyebrow="Side by side" title={`${content.comparison.ourLabel} vs ${content.comparison.otherLabel}.`} />
            <ComparisonTable c={content.comparison} />
            <ComparisonVerdict c={content.comparison} />
          </div>
        </section>
      )}

      {/* ── Benefits ── */}
      {content?.benefits && (
        <section id="benefits" className={`scroll-mt-16 sm:scroll-mt-20 bg-[#F5F5F2] ${SECTION_Y}`}>
          <div className="max-w-6xl mx-auto px-6 sm:px-8">
            <SectionHead eyebrow={content.benefits.eyebrow} title={content.benefits.title} intro={content.benefits.intro} />
            <ul className="mt-9 sm:mt-12 grid sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-5">
              {content.benefits.items.map(({ icon: Icon, title, text }) => (
                <li key={title} className={`${card} p-5 sm:p-6`}>
                  <span className="flex items-center justify-center w-11 h-11 rounded-xl bg-slate-900 text-white">
                    <Icon size={19} strokeWidth={2} aria-hidden="true" />
                  </span>
                  <h3 className="mt-4 text-base font-semibold text-slate-900">{title}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-600">{text}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {/* ── How it works ── */}
      {content?.steps && (
        <section id="how-it-works" className={`scroll-mt-16 sm:scroll-mt-20 ${SECTION_Y}`}>
          <div className="max-w-5xl mx-auto px-6 sm:px-8 text-center">
            <Eyebrow>How it works</Eyebrow>
            <h2 className="mt-2 text-3xl sm:text-4xl font-semibold tracking-tight text-balance">{content.steps.title}</h2>
            <ol className="mt-9 sm:mt-12 grid sm:grid-cols-3 gap-3 sm:gap-5 text-left">
              {content.steps.items.map(({ icon: Icon, title, text }, i) => (
                <li key={title} className={`${card} flex sm:flex-col gap-4 p-4 sm:p-6`}>
                  <span className="flex shrink-0 items-center justify-center w-11 h-11 rounded-xl bg-slate-900 text-white">
                    <Icon size={19} strokeWidth={2} aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-400">Step {i + 1}</span>
                    <h3 className="mt-1 text-base font-semibold text-slate-900">{title}</h3>
                    <p className="mt-1 text-sm leading-relaxed text-slate-600">{text}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </section>
      )}

      {/* ── Use cases ── */}
      {content?.useCases && (
        <section className="bg-slate-950 text-white">
          <div className={`max-w-6xl mx-auto px-6 sm:px-8 ${SECTION_Y}`}>
            <div className="text-center max-w-2xl mx-auto">
              <Eyebrow tone="dark">Who it's for</Eyebrow>
              <h2 className="mt-2 text-3xl sm:text-4xl font-semibold tracking-tight text-balance">{content.useCases.title}</h2>
              <p className="mt-4 text-base sm:text-lg text-slate-300 text-balance">{content.useCases.intro}</p>
            </div>
            <ul className="mt-10 sm:mt-12 grid sm:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-7 pt-8 border-t border-white/10">
              {content.useCases.items.map(({ icon: Icon, title, text }) => (
                <li key={title} className="flex gap-3.5">
                  <Icon className="w-5 h-5 mt-0.5 flex-none text-emerald-400" aria-hidden="true" />
                  <div>
                    <h3 className="font-semibold text-white">{title}</h3>
                    <p className="mt-1 text-sm leading-relaxed text-slate-400">{text}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {/* ── FAQ ── */}
      {content && (
        <section id="faq" className={`scroll-mt-16 sm:scroll-mt-20 bg-[#FAFAF8] ${SECTION_Y}`}>
          <div className="max-w-2xl mx-auto px-6 sm:px-8">
            <div className="text-center">
              <Eyebrow>FAQ</Eyebrow>
              <h2 className="mt-2 text-2xl sm:text-3xl font-semibold tracking-tight">Frequently asked questions</h2>
            </div>
            <div className="mt-10">
              {content.faqs.map((f) => (
                <FaqItem key={f.q} {...f} />
              ))}
            </div>
          </div>
        </section>
      )}

      {content && <RelatedLinks paths={content.related} />}

      {/* ── Final CTA ── */}
      {content && (
        <section className={SECTION_Y}>
          <div className="max-w-2xl mx-auto px-6 sm:px-8 text-center">
            <h2 className="text-3xl sm:text-5xl font-semibold tracking-tight text-balance">{content.cta.title}</h2>
            <p className="mt-3 text-base sm:text-lg text-slate-600">{content.cta.text}</p>
            <div className="mt-8 flex flex-col sm:flex-row sm:justify-center gap-3">
              {primaryButton("w-full sm:w-auto")}
              {secondaryButton("w-full sm:w-auto")}
            </div>
          </div>
        </section>
      )}

      <SiteLinksFooter />
      {auth.showAuthModal && <AuthModel {...auth.modalProps} />}
    </div>
  );
}
