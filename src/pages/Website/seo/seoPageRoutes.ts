/**
 * Public SEO pages: one per feature and one per comparison.
 *
 * No imports here on purpose: vite.config.ts reads this list at build time to write a real
 * <path>/index.html for each page (so the CDN answers 200 rather than 404, and crawlers
 * that don't run JS still get the page's own title, description and canonical).
 */
export type SeoPageGroup = "feature" | "compare";

export interface SeoPageMeta {
  path: string;
  group: SeoPageGroup;
  /** Short name for links (footer, related pages, breadcrumbs). */
  label: string;
  title: string;
  description: string;
}

export const COMPARE_HUB = "/compare";

export const SEO_PAGES: SeoPageMeta[] = [
  {
    path: "/ai-receptionist",
    group: "feature",
    label: "AI Receptionist",
    title: "AI Receptionist That Answers Every Call 24/7 | ShivAI",
    description:
      "ShivAI's AI receptionist answers calls and website visitors 24/7 in 56+ languages, books appointments, qualifies leads and hands urgent calls to your team.",
  },
  {
    path: "/agentic-crm",
    group: "feature",
    label: "Agentic CRM",
    title: "Agentic CRM: The CRM Your AI Fills In for You | ShivAI",
    description:
      "ShivAI's Agentic CRM is updated by your AI employees as they work. Every call, lead, booking and ticket is logged and summarised, ready for your team.",
  },
  {
    path: "/ai-appointment-booking",
    group: "feature",
    label: "AI Appointment Booking",
    title: "AI Appointment Booking & Scheduling, 24/7 | ShivAI",
    description:
      "Let customers book by talking. ShivAI's AI books, reschedules and cancels appointments by phone and website, day or night, and keeps your calendar in sync.",
  },
  {
    path: COMPARE_HUB,
    group: "compare",
    label: "All comparisons",
    title: "Compare ShivAI With Alternatives | ShivAI",
    description:
      "Side-by-side comparisons of ShivAI with other digital business cards, receptionist services and the traditional front desk, so you can pick the right fit.",
  },
  {
    path: "/compare/shivai-vs-popl",
    group: "compare",
    label: "ShivAI vs Popl",
    title: "ShivAI vs Popl: Digital Business Card Comparison",
    description:
      "ShivAI vs Popl compared: sharing, free plans, NFC and the AI Manager that talks to your card visitors. See which digital business card fits you best.",
  },
  {
    path: "/compare/shivai-vs-hihello",
    group: "compare",
    label: "ShivAI vs HiHello",
    title: "ShivAI vs HiHello: Digital Business Card Comparison",
    description:
      "ShivAI vs HiHello compared: free plans, sharing, extras and the AI Manager built into every ShivAI card. Find the right digital business card for you.",
  },
  {
    path: "/compare/shivai-vs-blinq",
    group: "compare",
    label: "ShivAI vs Blinq",
    title: "ShivAI vs Blinq: Digital Business Card Comparison",
    description:
      "ShivAI vs Blinq compared: wallet passes, NFC, free plans and an AI Manager that turns card views into conversations. See which card suits you.",
  },
  {
    path: "/compare/shivai-vs-smith-ai",
    group: "compare",
    label: "ShivAI vs Smith.ai",
    title: "ShivAI vs Smith.ai: AI Receptionist Comparison",
    description:
      "ShivAI vs Smith.ai compared: AI employees or an answering service? Languages, pricing model, website visitors and a built-in CRM, side by side.",
  },
  {
    path: "/compare/ai-receptionist-vs-human-receptionist",
    group: "compare",
    label: "AI vs Human Receptionist",
    title: "AI Receptionist vs Human Receptionist: Cost & Fit | ShivAI",
    description:
      "AI receptionist vs human receptionist: compare cost, hours, languages and call capacity, and see how combining both gives customers the best experience.",
  },
];

export const seoPage = (path: string) => SEO_PAGES.find((p) => p.path === path);
