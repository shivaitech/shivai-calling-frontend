import type { LucideIcon } from "lucide-react";
import {
  Bot,
  Building2,
  CalendarCheck,
  CalendarDays,
  Clock,
  GraduationCap,
  Home,
  Languages,
  LayoutDashboard,
  LifeBuoy,
  MessageSquare,
  PhoneCall,
  PhoneForwarded,
  Plug,
  RefreshCw,
  Rocket,
  Scissors,
  Send,
  Settings2,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Stethoscope,
  Target,
  UserCheck,
  Users,
  Briefcase,
} from "lucide-react";
import { DIGITAL_CARD_HOME } from "../../digitalCardRoutes";

export interface Faq {
  q: string;
  a: string;
}

interface IconText {
  icon: LucideIcon;
  title: string;
  text: string;
}

/** Facts about another product. Kept conservative and dated: see COMPARE_REVIEWED. */
export interface Comparison {
  other: string;
  /** Column headings. */
  ourLabel: string;
  otherLabel: string;
  rows: { label: string; ours: string; other: string }[];
  chooseOursTitle: string;
  chooseOurs: string[];
  chooseOtherTitle: string;
  chooseOther: string[];
  verdict: string;
  /** False for generic comparisons (AI vs human), which need no trademark note. */
  isBrand: boolean;
}

export interface SeoPageContent {
  eyebrow: string;
  h1: string;
  lead: string;
  highlights: { value: string; label: string }[];
  /** Where the main button goes: open sign-up, or a link (the card pages). */
  primary: { kind: "signup"; label: string } | { kind: "link"; label: string; href: string };
  benefits?: { eyebrow: string; title: string; intro: string; items: IconText[] };
  steps?: { title: string; items: IconText[] };
  useCases?: { title: string; intro: string; items: IconText[] };
  comparison?: Comparison;
  faqs: Faq[];
  related: string[];
  cta: { title: string; text: string };
}

/** Month the competitor facts were last checked. Update when you re-check them. */
export const COMPARE_REVIEWED = "November 2026";

const CARD = `${DIGITAL_CARD_HOME}/`;
const SIGNUP = { kind: "signup", label: "Start free trial" } as const;
const CREATE_CARD = { kind: "link", label: "Create your free card", href: CARD } as const;

const CARD_PLANS =
  "Essential is free for life for Founding Members who create a card before 31 December 2026. Paid plans with the AI Manager start at $14.99 a month, billed yearly.";

export const SEO_CONTENT: Record<string, SeoPageContent> = {
  // ── Features ────────────────────────────────────────────────────────────────
  "/ai-receptionist": {
    eyebrow: "AI Receptionist",
    h1: "An AI receptionist that answers every call, 24/7.",
    lead:
      "ShivAI's AI receptionist picks up every call and website conversation, answers questions about your business, captures each caller's details, books appointments and passes urgent calls to your team. It speaks 56+ languages and never puts anyone on hold.",
    highlights: [
      { value: "24/7", label: "Answers day and night, weekends and holidays" },
      { value: "56+", label: "Languages, with native-quality pronunciation" },
      { value: "Minutes", label: "To go live, with one line of code" },
    ],
    primary: SIGNUP,
    benefits: {
      eyebrow: "Why ShivAI",
      title: "The front desk that never closes.",
      intro: "Everything a great receptionist does on the phone, without the hold music, missed calls or after-hours voicemail.",
      items: [
        { icon: PhoneCall, title: "Never miss a call", text: "Every caller and website visitor gets an instant, natural answer, including the ones that arrive after hours or while your team is busy." },
        { icon: Users, title: "Many callers at once", text: "No queue and no waiting. Your AI receptionist talks to everyone who calls, at the same time." },
        { icon: CalendarCheck, title: "Books appointments", text: "It checks availability and books visits, demos and consultations straight into your calendar." },
        { icon: UserCheck, title: "Qualifies every lead", text: "It asks the questions you choose and saves each lead to your Agentic CRM with a summary of the conversation." },
        { icon: PhoneForwarded, title: "Hands off to your team", text: "When a caller needs a person, it passes the conversation to the right staff member with full context." },
        { icon: Languages, title: "Speaks their language", text: "Callers talk in their own language. ShivAI understands them and answers in the same language." },
      ],
    },
    steps: {
      title: "Live in three steps.",
      items: [
        { icon: Settings2, title: "Train it on your business", text: "Add your FAQs, services, prices, opening hours and booking rules. ShivAI learns them in minutes." },
        { icon: Plug, title: "Connect your channels", text: "Add ShivAI to your website with one line of code and connect your phone line, WhatsApp and calendar." },
        { icon: Rocket, title: "Go live and improve", text: "Every conversation is logged in your dashboard with a summary, so you can refine answers as you go." },
      ],
    },
    useCases: {
      title: "Built for businesses that live on the phone.",
      intro: "Any team that loses customers to missed calls or slow replies.",
      items: [
        { icon: Stethoscope, title: "Clinics and healthcare", text: "Book and reschedule patient appointments and answer questions about timings and services." },
        { icon: Home, title: "Real estate", text: "Qualify buyers and tenants and schedule property visits around the clock." },
        { icon: Scissors, title: "Salons and wellness", text: "Take bookings while your team is with clients, and fill cancellations fast." },
        { icon: ShoppingBag, title: "Retail and e-commerce", text: "Answer product and order questions instantly, in your customer's language." },
        { icon: Briefcase, title: "Professional services", text: "Run first-call intake for law, accounting and consulting firms." },
        { icon: Building2, title: "Hospitality", text: "Handle reservations and guest questions in many languages, day and night." },
      ],
    },
    faqs: [
      { q: "What is an AI receptionist?", a: "An AI receptionist is voice AI software that answers your business calls and website conversations like a trained front-desk employee. It greets callers, answers questions, books appointments, takes messages and passes calls to staff when needed, 24 hours a day." },
      { q: "How much does an AI receptionist cost?", a: "Much less than a full-time receptionist. ShivAI plans scale with your call volume and number of AI employees, and you can start with a free trial with no credit card. See the pricing page for current plans." },
      { q: "Will callers know they're talking to AI?", a: "ShivAI introduces itself clearly and speaks naturally. Being open about AI builds trust, and callers can always ask to speak to a person." },
      { q: "Can the AI receptionist transfer calls to my staff?", a: "Yes. You set the rules. Urgent calls, important customers or anything it can't answer go to the right person, with a summary of the conversation." },
      { q: "Do I need new hardware or software?", a: "No. ShivAI runs in the cloud. You add it to your website with one line of code and connect the channels you already use." },
      { q: "Which languages does it speak?", a: "ShivAI handles conversations in 56+ languages with native-quality pronunciation, so customers can talk in the language they're most comfortable with." },
    ],
    related: ["/ai-appointment-booking", "/agentic-crm", "/compare/ai-receptionist-vs-human-receptionist", "/compare/shivai-vs-smith-ai"],
    cta: { title: "Hire your AI receptionist today.", text: "Start free, train it on your business in minutes and let it take your next call." },
  },

  "/agentic-crm": {
    eyebrow: "Agentic CRM",
    h1: "The CRM your AI employees fill in for you.",
    lead:
      "Most CRMs wait for someone to type. ShivAI's Agentic CRM is updated by your AI employees as they work. Every call, lead, booking and support ticket is logged, summarised and ready for follow-up, so your team spends its time closing, not on data entry.",
    highlights: [
      { value: "Every", label: "Call, lead and booking logged as it happens" },
      { value: "2", label: "Ready-made CRM apps: Appointment and Support" },
      { value: "1", label: "Workspace for your AI employees and your team" },
    ],
    primary: SIGNUP,
    benefits: {
      eyebrow: "Why it's different",
      title: "A CRM that does the work.",
      intro: "Your AI employees talk to customers, and the CRM fills itself in. Your people pick up where the AI leaves off.",
      items: [
        { icon: Bot, title: "Fills itself in", text: "AI employees create and update records as they talk: contact details, intent, next steps and a summary." },
        { icon: Target, title: "Leads ready to work", text: "Each lead arrives qualified, so your team knows who to call first." },
        { icon: CalendarDays, title: "Appointment CRM", text: "Bookings, reschedules and cancellations from your AI land in a shared calendar for your staff." },
        { icon: LifeBuoy, title: "Support CRM", text: "Customer issues become tickets with the full conversation attached, ready to resolve." },
        { icon: LayoutDashboard, title: "Command Center for your team", text: "Your staff get one place for calls, leads, follow-ups and activity, working side by side with the AI." },
        { icon: ShieldCheck, title: "Access you control", text: "Give each staff member a role and choose exactly which features they can use." },
      ],
    },
    steps: {
      title: "Up and running in three steps.",
      items: [
        { icon: Bot, title: "Hire an AI employee", text: "Set up a sales, support or booking AI employee and train it on your business." },
        { icon: Plug, title: "Install the apps you need", text: "Add Appointment CRM or Support CRM from the Apps Marketplace in one click." },
        { icon: Users, title: "Invite your team", text: "Add staff, set their access and work every lead and ticket from the Command Center." },
      ],
    },
    useCases: {
      title: "One CRM, many teams.",
      intro: "Wherever conversations turn into work, the Agentic CRM keeps it moving.",
      items: [
        { icon: Target, title: "Sales teams", text: "Qualified leads with call summaries, ready for a human to close." },
        { icon: Stethoscope, title: "Clinics and doctors", text: "Patient bookings in shared and personal calendars, with a calendar app for doctors on their phones." },
        { icon: LifeBuoy, title: "Support teams", text: "Tickets created from real conversations, with nothing lost between the call and the fix." },
        { icon: Briefcase, title: "Service businesses", text: "Every enquiry, booking and follow-up in one place, for owners and staff alike." },
      ],
    },
    faqs: [
      { q: "What is an agentic CRM?", a: "An agentic CRM is a customer relationship management system where AI agents keep it up to date. Instead of people typing notes after every call, AI employees log conversations, qualify leads, book appointments and create tickets automatically, and people step in where judgement is needed." },
      { q: "How is it different from a traditional CRM?", a: "A traditional CRM is a database your team has to fill in. ShivAI's Agentic CRM is filled in by the AI employees talking to your customers, and it lives in the same workspace as them, so there's nothing to sync." },
      { q: "Can I keep using my existing CRM?", a: "Yes. ShivAI integrates with HubSpot, Zoho, Odoo and Freshworks, so leads and calls can flow into the tools you already use." },
      { q: "Who on my team can see the data?", a: "You decide. Each staff member gets a role, and you can switch individual features on or off for each person." },
      { q: "Which CRM apps are available?", a: "Appointment CRM for bookings and calendars, and Support CRM for tickets. Both install from the ShivAI Apps Marketplace." },
    ],
    related: ["/ai-receptionist", "/ai-appointment-booking", "/compare/shivai-vs-smith-ai", "/pricing"],
    cta: { title: "Stop typing. Start closing.", text: "Start free and let your AI employees keep your CRM up to date from the first call." },
  },

  "/ai-appointment-booking": {
    eyebrow: "AI Appointment Booking",
    h1: "AI appointment booking that fills your calendar, 24/7.",
    lead:
      "Let customers book by talking. ShivAI's AI employee answers calls and website conversations, finds a time that works, books the appointment into your calendar and handles reschedules and cancellations, day or night, in 56+ languages.",
    highlights: [
      { value: "24/7", label: "Bookings, even after hours" },
      { value: "56+", label: "Languages your customers can book in" },
      { value: "Synced", label: "With Google Calendar and Calendly" },
    ],
    primary: SIGNUP,
    benefits: {
      eyebrow: "Why ShivAI",
      title: "Booking without the back-and-forth.",
      intro: "No forms, no phone tag. Customers say what they need and leave with a confirmed time.",
      items: [
        { icon: CalendarCheck, title: "Books while you sleep", text: "Customers book the moment they call, instead of waiting for opening hours." },
        { icon: RefreshCw, title: "Reschedules and cancels", text: "Changes happen in the same conversation, and the freed slot opens up for someone else." },
        { icon: Clock, title: "Follows your rules", text: "It works within your opening hours, services and staff availability." },
        { icon: Users, title: "Staff calendars", text: "Each staff member gets their own calendar, and doctors can manage theirs from a calendar app on their phone." },
        { icon: MessageSquare, title: "Answers questions too", text: "Prices, locations, what to bring: customers get answers before they book." },
        { icon: Plug, title: "Works with your tools", text: "Every booking is saved in Appointment CRM and can sync with Google Calendar and Calendly." },
      ],
    },
    steps: {
      title: "Taking bookings in three steps.",
      items: [
        { icon: Settings2, title: "Add services and hours", text: "Tell ShivAI what you offer, how long each service takes and when you're open." },
        { icon: CalendarDays, title: "Connect your calendar", text: "Use Appointment CRM, Google Calendar or Calendly, and add your staff." },
        { icon: Send, title: "Share and go live", text: "Put ShivAI on your website, phone line and WhatsApp, and let it take bookings." },
      ],
    },
    useCases: {
      title: "Made for businesses that run on appointments.",
      intro: "If your day is built around a calendar, ShivAI keeps it full.",
      items: [
        { icon: Stethoscope, title: "Clinics and hospitals", text: "Patient appointments, follow-ups and doctor schedules." },
        { icon: Scissors, title: "Salons and spas", text: "Bookings for every stylist and therapist, even during busy hours." },
        { icon: Home, title: "Real estate", text: "Property viewings booked the moment a buyer calls." },
        { icon: Briefcase, title: "Consultants and coaches", text: "Discovery calls and sessions, booked without the email chain." },
        { icon: GraduationCap, title: "Education", text: "Admissions and counselling sessions for students and parents." },
        { icon: Sparkles, title: "Wellness and fitness", text: "Classes, trials and personal sessions, filled around the clock." },
      ],
    },
    faqs: [
      { q: "What is AI appointment booking?", a: "AI appointment booking means an AI agent schedules appointments for you through natural conversation, by phone, website or chat. It checks your availability, books the slot, confirms the details and updates your calendar without staff involvement." },
      { q: "Can customers reschedule or cancel with the AI?", a: "Yes. Customers can change or cancel a booking in the same kind of conversation, and the slot becomes available again." },
      { q: "Does it work for clinics and doctors?", a: "Yes. ShivAI's Appointment CRM includes staff calendars, and doctors can view and manage their schedule from a calendar app on their phone." },
      { q: "Which calendars does it work with?", a: "Bookings are saved in ShivAI's Appointment CRM and can sync with Google Calendar and Calendly." },
      { q: "What if there's no free slot?", a: "ShivAI offers the nearest available times, or takes the customer's details so your team can follow up." },
    ],
    related: ["/ai-receptionist", "/agentic-crm", "/compare/ai-receptionist-vs-human-receptionist", "/pricing"],
    cta: { title: "Let your calendar fill itself.", text: "Start free and take your first AI booking today." },
  },

  // ── Comparisons ─────────────────────────────────────────────────────────────
  "/compare/shivai-vs-popl": {
    eyebrow: "Compare",
    h1: "ShivAI vs Popl: which digital business card is right for you?",
    lead:
      "Popl and ShivAI both replace paper business cards with a profile you share by link or QR code. The difference is what happens after someone opens it. Popl is known for NFC products and lead capture for teams. ShivAI adds an AI Manager that talks to the people who view your card and turns introductions into conversations.",
    highlights: [
      { value: "Free", label: "Essential plan for Founding Members" },
      { value: "AI", label: "Manager built into Signature and Prestige" },
      { value: "∞", label: "Unlimited sharing on every plan" },
    ],
    primary: CREATE_CARD,
    comparison: {
      other: "Popl",
      ourLabel: "ShivAI",
      otherLabel: "Popl",
      isBrand: true,
      rows: [
        { label: "Best known for", ours: "A digital card with a built-in AI Manager", other: "NFC products and lead capture for teams" },
        { label: "Share by link and QR code", ours: "Yes", other: "Yes" },
        { label: "AI that talks to your card's visitors", ours: "Yes, on Signature and Prestige", other: "Not a core feature" },
        { label: "Free plan", ours: "Essential, free for life for Founding Members", other: "Yes, a basic free plan" },
        { label: "Physical NFC products", ours: "Digital first: link and QR", other: "Yes, a wide range" },
        { label: "Paid plans", ours: "From $14.99/month, billed yearly", other: "See Popl's pricing page" },
      ],
      chooseOursTitle: "Choose ShivAI if",
      chooseOurs: [
        "You want your card to keep working when you're busy, with an AI that answers questions and captures interest.",
        "You run a business and want card leads in the same workspace as your AI employees and CRM.",
        "You want a free card now, with room to add AI later.",
      ],
      chooseOtherTitle: "Choose Popl if",
      chooseOther: ["You need branded NFC cards and accessories for a large team.", "Your main use is scanning leads at events and trade shows."],
      verdict:
        "If your card is mainly a tap-to-share tool for events, Popl is a strong choice. If you want your card to start conversations and bring you leads while you're away, ShivAI's AI Manager is the difference.",
    },
    faqs: [
      { q: "Is ShivAI a good Popl alternative?", a: "Yes, if you want a digital business card with an AI Manager built in. ShivAI covers what most people use a digital card for, a profile shared by link or QR code, and adds an AI that talks to visitors and captures leads." },
      { q: "Can I switch from Popl to ShivAI?", a: "Yes. Create your ShivAI card, add your details and links, and share your new link or QR code. When you edit your card later, the same link and QR code keep working." },
      { q: "Is ShivAI's digital business card free?", a: CARD_PLANS },
    ],
    related: [CARD, "/compare/shivai-vs-hihello", "/compare/shivai-vs-blinq", "/compare"],
    cta: { title: "Make your card do more.", text: "Create your free ShivAI card in minutes. No app needed for the people you share it with." },
  },

  "/compare/shivai-vs-hihello": {
    eyebrow: "Compare",
    h1: "ShivAI vs HiHello: which digital business card is right for you?",
    lead:
      "HiHello and ShivAI both give you a digital business card you share by link or QR code. HiHello is known for pairing cards with email signatures and virtual backgrounds. ShivAI focuses on what happens next: an AI Manager on your card that talks to visitors and turns introductions into opportunities.",
    highlights: [
      { value: "Free", label: "Essential plan for Founding Members" },
      { value: "AI", label: "Manager built into Signature and Prestige" },
      { value: "∞", label: "Unlimited sharing on every plan" },
    ],
    primary: CREATE_CARD,
    comparison: {
      other: "HiHello",
      ourLabel: "ShivAI",
      otherLabel: "HiHello",
      isBrand: true,
      rows: [
        { label: "Best known for", ours: "A digital card with a built-in AI Manager", other: "Cards with email signatures and virtual backgrounds" },
        { label: "Share by link and QR code", ours: "Yes", other: "Yes" },
        { label: "AI that talks to your card's visitors", ours: "Yes, on Signature and Prestige", other: "Not a core feature" },
        { label: "Free plan", ours: "Essential, free for life for Founding Members", other: "Yes" },
        { label: "Designer QR wallpapers", ours: "Yes, for phone, tablet and desktop", other: "See HiHello's site" },
        { label: "Paid plans", ours: "From $14.99/month, billed yearly", other: "See HiHello's pricing page" },
      ],
      chooseOursTitle: "Choose ShivAI if",
      chooseOurs: [
        "You want visitors to be able to ask your AI Manager about you and your work, any time.",
        "You want your card connected to AI employees and a CRM for your business.",
        "You like a designer QR card you can set as your phone wallpaper.",
      ],
      chooseOtherTitle: "Choose HiHello if",
      chooseOther: ["Matching email signatures and virtual backgrounds for a whole company are your priority."],
      verdict:
        "HiHello suits teams that want a consistent card, signature and background set. ShivAI suits people who want their card to keep the conversation going, with an AI Manager that answers for them.",
    },
    faqs: [
      { q: "Is ShivAI a good HiHello alternative?", a: "Yes, if you want an AI Manager on your card. ShivAI gives you the essentials of a digital business card plus an AI that can talk to the people who view it." },
      { q: "Do people need an app to view a ShivAI card?", a: "No. Your card opens in any browser, so there's nothing to install to view it, call you, message you or save your details." },
      { q: "Is ShivAI's digital business card free?", a: CARD_PLANS },
    ],
    related: [CARD, "/compare/shivai-vs-popl", "/compare/shivai-vs-blinq", "/compare"],
    cta: { title: "Your card, with an AI Manager.", text: "Create your free ShivAI card in minutes and share it everywhere." },
  },

  "/compare/shivai-vs-blinq": {
    eyebrow: "Compare",
    h1: "ShivAI vs Blinq: which digital business card is right for you?",
    lead:
      "Blinq and ShivAI both turn your business card into a link and QR code. Blinq is known for polished cards with Apple and Google Wallet passes and NFC cards. ShivAI adds an AI Manager to your card that talks to visitors and captures leads, with wallet passes on the way.",
    highlights: [
      { value: "Free", label: "Essential plan for Founding Members" },
      { value: "AI", label: "Manager built into Signature and Prestige" },
      { value: "∞", label: "Unlimited sharing on every plan" },
    ],
    primary: CREATE_CARD,
    comparison: {
      other: "Blinq",
      ourLabel: "ShivAI",
      otherLabel: "Blinq",
      isBrand: true,
      rows: [
        { label: "Best known for", ours: "A digital card with a built-in AI Manager", other: "Polished cards with wallet passes" },
        { label: "Share by link and QR code", ours: "Yes", other: "Yes" },
        { label: "AI that talks to your card's visitors", ours: "Yes, on Signature and Prestige", other: "Not a core feature" },
        { label: "Apple and Google Wallet", ours: "Coming soon", other: "Yes" },
        { label: "NFC cards", ours: "Digital first: link and QR", other: "Yes" },
        { label: "Free plan", ours: "Essential, free for life for Founding Members", other: "Yes" },
      ],
      chooseOursTitle: "Choose ShivAI if",
      chooseOurs: [
        "You want an AI Manager that answers for you when you're not available.",
        "You want card leads to land in the same place as your AI employees and CRM.",
        "You want a free card for life as a Founding Member.",
      ],
      chooseOtherTitle: "Choose Blinq if",
      chooseOther: ["You need wallet passes today.", "You want physical NFC cards."],
      verdict:
        "Blinq is a polished choice if wallet passes and NFC matter most right now. ShivAI is the pick if you want your card to work for you, with an AI Manager that keeps the conversation going.",
    },
    faqs: [
      { q: "Is ShivAI a good Blinq alternative?", a: "Yes, especially if you want an AI Manager on your card. ShivAI covers sharing by link and QR code and adds an AI that talks to your visitors." },
      { q: "Does ShivAI support Apple and Google Wallet?", a: "It's on the way. Wallet support goes live on ShivAI cards as soon as it ships." },
      { q: "Is ShivAI's digital business card free?", a: CARD_PLANS },
    ],
    related: [CARD, "/compare/shivai-vs-popl", "/compare/shivai-vs-hihello", "/compare"],
    cta: { title: "A card that talks back.", text: "Create your free ShivAI card and add an AI Manager whenever you're ready." },
  },

  "/compare/shivai-vs-smith-ai": {
    eyebrow: "Compare",
    h1: "ShivAI vs Smith.ai: AI employees or an answering service?",
    lead:
      "Smith.ai is a virtual receptionist service that answers calls for small businesses using a mix of human receptionists and AI. ShivAI is an AI business workspace: AI employees answer calls and website visitors in 56+ languages, book appointments and log every conversation in a built-in Agentic CRM.",
    highlights: [
      { value: "24/7", label: "AI employees that never clock off" },
      { value: "56+", label: "Languages, with native-quality pronunciation" },
      { value: "Built in", label: "Agentic CRM, Command Center and apps" },
    ],
    primary: SIGNUP,
    comparison: {
      other: "Smith.ai",
      ourLabel: "ShivAI",
      otherLabel: "Smith.ai",
      isBrand: true,
      rows: [
        { label: "Approach", ours: "AI employees you train and control", other: "Answering service with human and AI receptionists" },
        { label: "Availability", ours: "24/7", other: "24/7" },
        { label: "Languages", ours: "56+", other: "English and Spanish" },
        { label: "Website visitors", ours: "Voice AI on your website", other: "Website chat" },
        { label: "CRM", ours: "Built-in Agentic CRM, plus integrations", other: "Integrations with popular CRMs" },
        { label: "Pricing model", ours: "Plans by usage and AI employees, free trial", other: "Plans priced per call" },
      ],
      chooseOursTitle: "Choose ShivAI if",
      chooseOurs: [
        "You serve customers in many languages.",
        "You want AI that books, qualifies and logs everything into one workspace.",
        "You want your team working beside the AI, with access you control.",
      ],
      chooseOtherTitle: "Choose Smith.ai if",
      chooseOther: ["You want live human receptionists on your calls."],
      verdict:
        "Smith.ai is a good fit if you want people answering your phone. ShivAI is built for businesses that want AI employees doing the work at any volume, in any language, with every conversation captured in their CRM.",
    },
    faqs: [
      { q: "Is ShivAI a Smith.ai alternative?", a: "Yes. Both answer your business calls, but ShivAI uses AI employees you train yourself, works in 56+ languages and includes a built-in Agentic CRM and team workspace." },
      { q: "Can ShivAI hand calls to a human?", a: "Yes. ShivAI answers and qualifies first, then passes calls that need a person to your staff, with a summary of the conversation." },
      { q: "How do I try ShivAI?", a: "Start a free trial with no credit card, train your AI employee on your business and go live in minutes." },
    ],
    related: ["/ai-receptionist", "/compare/ai-receptionist-vs-human-receptionist", "/agentic-crm", "/compare"],
    cta: { title: "Meet your AI receptionist.", text: "Start free and see how ShivAI handles your calls in minutes." },
  },

  "/compare/ai-receptionist-vs-human-receptionist": {
    eyebrow: "Compare",
    h1: "AI receptionist vs human receptionist: cost, coverage and when to use each.",
    lead:
      "A human receptionist brings warmth and judgement but works set hours and handles one call at a time. An AI receptionist answers every call instantly, 24/7, in many languages, for a fraction of the cost. Most businesses get the best result by combining the two.",
    highlights: [
      { value: "24/7", label: "Coverage, including nights and holidays" },
      { value: "Many", label: "Callers handled at the same time" },
      { value: "Minutes", label: "To set up, instead of weeks to hire" },
    ],
    primary: SIGNUP,
    comparison: {
      other: "Human receptionist",
      ourLabel: "AI receptionist (ShivAI)",
      otherLabel: "Human receptionist",
      isBrand: false,
      rows: [
        { label: "Hours", ours: "24/7, including holidays", other: "Set shifts, usually business hours" },
        { label: "Calls at once", ours: "Many at the same time", other: "One at a time" },
        { label: "Languages", ours: "56+", other: "The languages they speak" },
        { label: "Cost", ours: "A monthly plan, a fraction of a salary", other: "Salary, benefits, training and cover for leave" },
        { label: "Setup time", ours: "Minutes", other: "Weeks to hire and train" },
        { label: "Complex or sensitive calls", ours: "Hands off to your team with context", other: "Strong: empathy and judgement" },
        { label: "Notes and data entry", ours: "Logs every call to the CRM automatically", other: "Manual notes" },
      ],
      chooseOursTitle: "Use an AI receptionist for",
      chooseOurs: ["After-hours, weekend and holiday calls.", "Busy periods when calls arrive at once.", "Routine questions, bookings and lead capture.", "Callers who speak other languages."],
      chooseOtherTitle: "Keep people for",
      chooseOther: ["Sensitive, emotional or high-value conversations.", "In-person welcome and visitors at your front desk."],
      verdict:
        "Use AI for coverage and volume, and people for relationships. ShivAI answers first, handles the routine and passes the calls that need a human to your team with full context.",
    },
    faqs: [
      { q: "Is an AI receptionist cheaper than a human receptionist?", a: "In most cases, yes. An AI receptionist costs a monthly plan rather than a salary, benefits and cover, and it works 24/7 without overtime." },
      { q: "Can an AI receptionist replace a human receptionist?", a: "For routine calls, bookings and questions, an AI receptionist can handle the work on its own. Many businesses keep people for sensitive conversations and in-person visitors, and let the AI cover everything else." },
      { q: "Do customers like talking to an AI receptionist?", a: "Most callers want a fast, correct answer. A natural-sounding AI that answers instantly, in their language, and passes them to a person when needed gives them that." },
    ],
    related: ["/ai-receptionist", "/compare/shivai-vs-smith-ai", "/ai-appointment-booking", "/compare"],
    cta: { title: "Give your front desk a 24/7 teammate.", text: "Start free and let ShivAI take the calls your team can't." },
  },
};
