import { ReactNode, useEffect, useRef, useState } from "react";
import {
  Camera,
  Check,
  ChevronDown,
  Globe,
  Info,
  Layers,
  LucideIcon,
  Mail,
  Phone,
  Plus,
  Share2,
  Sparkles,
  Star,
  Upload,
  User,
  UserPlus,
  UserRound,
  Wallet,
  X,
} from "lucide-react";
import type { ImageKind } from "./photo";
import { CardData, EMAIL_LABELS, MAX_ADDITIONAL_EMAILS, MAX_ADDITIONAL_PHONES, PHONE_LABELS } from "./types";
import type { CardEmail, CardHighlight, CardPhone, EmailLabel, PhoneLabel } from "../../../services/businessCardAPI";
import { httpsLink, isWebLink } from "../../../services/businessCardAPI";
import CountryCodeSelect from "./CountryCodeSelect";
import SocialLinksEditor from "./SocialLinksEditor";
import VenturesEditor from "./VenturesEditor";
import PayMeEditor from "./PayMeEditor";
import { CARD_EXTRAS } from "./features";
import { visiblePayMethods } from "./payMe";
import WhatsAppIcon from "./WhatsAppIcon";
import UsernameField from "./UsernameField";
import TaglineIdeas from "./TaglineIdeas";
import { TAGLINE_MAX } from "./taglineTemplates";
import { editImage, type EditImageOptions } from "./ImageEditor";
import { BANNER_ASPECT } from "./ventureKinds";
import { COMPANY_MAX, JOB_TITLE_MAX, ROLE_MAX, roleLength } from "./validate";

// The card shows the photo in a 4:5 portrait frame with rounded corners.
const PHOTO_EDIT: EditImageOptions = { title: "Edit profile photo", aspects: [{ label: "Portrait", value: 4 / 5 }], rounded: true, maxSide: 1600 };
const LOGO_EDIT: EditImageOptions = {
  title: "Edit logo",
  aspects: [
    { label: "Original", value: null },
    { label: "Square", value: 1 },
    { label: "Wide", value: 3 },
  ],
  keepTransparency: true,
  maxSide: 1024,
};
/** A project shown Large: a 16:9 banner across the card. */
const BANNER_EDIT: EditImageOptions = {
  title: "Crop banner",
  aspects: [
    { label: "Banner 16:9", value: BANNER_ASPECT },
    { label: "Original", value: null },
  ],
  maxSide: 2000,
};
/** A project at Small / Medium: a logo or cover, with the banner shape on offer for later. */
const VENTURE_IMAGE_EDIT: EditImageOptions = {
  ...LOGO_EDIT,
  title: "Edit image",
  aspects: [...(LOGO_EDIT.aspects ?? []), { label: "Banner 16:9", value: BANNER_ASPECT }],
};

/** Accent colours offered as swatches; any other colour comes from the "+" picker. */
const ACCENTS = ["#161616", "#1f4f9b", "#2a8c7b", "#7c4bab", "#b4702e"];

const WaIcon = ({ size = 16 }: { size?: number }) => <WhatsAppIcon mono size={size} />;
/** Actions that can be the card’s big featured button (what each needs is in setupNote below). */
const HIGHLIGHTS: { id: CardHighlight; label: string; Icon: LucideIcon | typeof WaIcon }[] = [
  { id: "ai", label: "AI Manager", Icon: Sparkles },
  { id: "whatsapp", label: "WhatsApp", Icon: WaIcon },
  { id: "email", label: "Email", Icon: Mail },
  { id: "pay", label: "Pay Me", Icon: Wallet },
  { id: "save", label: "Save Contact", Icon: UserPlus },
];

export function Field({ label, error, required, children }: { label: string; error?: string; required?: boolean; children: ReactNode }) {
  return (
    <label className="field">
      <span>
        {label}
        {required && (
          <b className="req" aria-hidden="true">
            {" "}
            *
          </b>
        )}
      </span>
      {children}
      {error && <small className="err">{error}</small>}
    </label>
  );
}

/**
 * One builder section: an icon, a title and a one-line description, collapsible. A section
 * holding an error is always open, so a problem is never hidden behind a closed header.
 */
function FormSection({
  id,
  icon: Icon,
  title,
  subtitle,
  hasError = false,
  children,
}: {
  id?: string;
  icon: LucideIcon;
  title: string;
  subtitle: string;
  hasError?: boolean;
  children: ReactNode;
}) {
  const [open, setOpen] = useState(true);
  const shown = open || hasError;
  const bodyId = `${id ?? title.toLowerCase().replace(/\W+/g, "-")}-body`;
  return (
    <section className={`panel fsec${shown ? " is-open" : ""}`} id={id}>
      <button type="button" className="fsec-head" aria-expanded={shown} aria-controls={bodyId} onClick={() => setOpen((v) => !v || hasError)}>
        <span className="fsec-ico" aria-hidden="true">
          <Icon size={19} strokeWidth={1.8} />
        </span>
        <span className="fsec-titles">
          <strong>{title}</strong>
          <small>{subtitle}</small>
        </span>
        <ChevronDown className="fsec-chev" size={18} aria-hidden="true" />
      </button>
      {shown && (
        <div className="fsec-body" id={bodyId}>
          {children}
        </div>
      )}
    </section>
  );
}

const patchAt = <T,>(arr: T[], i: number, patch: Partial<T>) => arr.map((x, j) => (j === i ? { ...x, ...patch } : x));

export interface AgentOption {
  id: string;
  name: string;
  status?: string;
}

export type CardPatch = Partial<CardData> | ((current: CardData) => Partial<CardData>);

interface CardFormProps {
  form: CardData;
  /** A patch, or a function of the latest form (use that after an await, so other edits aren't lost). */
  set: (patch: CardPatch) => void;
  errors: Record<string, string>;
  /** Turns a picked file into a URL the card can use (uploaded now, or a local data URL until save). null = failed (caller reports it). */
  onImageFile: (file: File, kind: ImageKind) => Promise<string | null>;
  /** null = hide the "AI Manager" section (e.g. before the visitor has an account). */
  agents: AgentOption[] | null;
  agentsLoading?: boolean;
  /** The card's username as last saved (editing), so it isn't reported as taken by itself. */
  savedUsername?: string;
  /** The card already exists: its username (link) is permanent and shown read-only. */
  usernameLocked?: boolean;
  /** Show the private "Card name" field (Signature and Prestige, where owners have more than one card). */
  cardName?: boolean;
  /** Uploads a PDF for a document/catalog entry. Leave out before the visitor has an account (links only). */
  onDocumentFile?: (file: File) => Promise<{ url: string; file_name: string }>;
  /** Reloads the owner's AI agents (after they create one in another tab). */
  onRefreshAgents?: () => void;
  /** Video is a Signature / Prestige feature: on other plans the Video tile is shown locked. */
  videoLocked?: boolean;
  /** Where "See plans" goes from the locked Video tile (left out = no button). */
  onUpgrade?: () => void;
  /** Uploads the card's video. Leave out before the visitor has an account (links only). */
  onVideoFile?: (file: File, onProgress: (percent: number) => void) => Promise<{ url: string; file_name: string }>;
  onDocumentError?: (message: string) => void;
}

/** All the editable sections of a business card (everything except the save bar / preview). */
export default function CardForm({
  form,
  set,
  errors,
  onImageFile,
  agents,
  agentsLoading = false,
  savedUsername,
  usernameLocked = false,
  cardName = false,
  onDocumentFile,
  onVideoFile,
  onRefreshAgents,
  videoLocked = false,
  onUpgrade,
  onDocumentError = () => {},
}: CardFormProps) {
  const fileRef = useRef<HTMLInputElement>(null);
  const colorRef = useRef<HTMLInputElement>(null);
  const err = (k: string) => errors[k];
  const errIn = (...prefixes: string[]) => Object.keys(errors).some((k) => prefixes.some((p) => k === p || k.startsWith(`${p}.`)));
  // Which image is being processed: "photo", or "logo-<venture index>".
  const [busy, setBusy] = useState<string | null>(null);
  const uploading = busy === "photo";

  const pickImage = async (file: File | undefined, kind: ImageKind, key: string, apply: (url: string) => void, edit?: EditImageOptions) => {
    if (!file) return;
    // Crop & adjust first; cancelling the editor cancels the upload.
    const edited = await editImage(file, edit ?? (kind === "photo" ? PHOTO_EDIT : LOGO_EDIT));
    if (!edited) return;
    setBusy(key);
    try {
      const url = await onImageFile(edited, kind);
      if (url) apply(url);
    } finally {
      setBusy(null);
    }
  };
  // A photo URL that failed to load shows the placeholder instead of a broken image.
  const [brokenUrl, setBrokenUrl] = useState("");
  const hasPhoto = !!form.image_url && form.image_url !== brokenUrl;
  const agentKnown = (agents ?? []).some((a) => a.id === form.agent_id);
  const extraPhones = form.additional_phones ?? [];
  // Featured button: only actions the card actually has can be picked.
  const highlightAvailable: Record<CardHighlight, boolean> = {
    ai: !!form.agent_id,
    whatsapp: !!form.phone_number.trim() && form.is_whatsapp_number,
    email: !!form.email.trim(),
    pay: visiblePayMethods(form.payment_methods).length > 0,
    save: true,
  };
  // Featured button: any option can be chosen. One that isn't set up yet gets the steps to finish
  // it; until then the card falls back the way CardView does (AI Manager if set, else none).
  const chosenHighlight: CardHighlight | null = form.highlight ?? (highlightAvailable.ai ? "ai" : null);
  const featuredOnCard: CardHighlight | null =
    form.highlight && highlightAvailable[form.highlight] ? form.highlight : highlightAvailable.ai ? "ai" : null;
  // "pickAgent": choose the agent right in the note; "createAgent": no agents yet, create one.
  const setupNote: { text: string; action?: { label: string; section?: string; href?: string }; agent?: "pick" | "create" } | null = (() => {
    if (!chosenHighlight || highlightAvailable[chosenHighlight]) return null;
    switch (chosenHighlight) {
      case "ai":
        if (agents === null) return { text: "Your AI Manager needs an AI agent. Create your card first, then create an AI agent and pick it in your card editor." };
        if (agents.length === 0 && agentsLoading) return { text: "Loading your AI agents…" };
        if (agents.length === 0)
          return { text: "You don’t have an AI agent yet. Create one (it opens in a new tab), then come back here and pick it.", agent: "create" };
        return { text: "Choose the AI agent visitors will talk to.", agent: "pick" };
      case "pay":
        return { text: "Add a payment method in Pay Me to show this button.", action: { label: "Set up Pay Me", section: "card-payme" } };
      case "whatsapp":
        return { text: "Turn on WhatsApp for your phone number in Contact to show this button.", action: { label: "Go to Contact", section: "card-contact" } };
      case "email":
        return { text: "Add your email in Contact to show this button.", action: { label: "Go to Contact", section: "card-contact" } };
      default:
        return null;
    }
  })();
  // Back from creating an agent in another tab: reload the list so it can be picked right here.
  const waitingForAgent = setupNote?.agent === "create";
  useEffect(() => {
    if (!waitingForAgent || !onRefreshAgents) return;
    const onBack = () => {
      if (document.visibilityState === "visible") onRefreshAgents();
    };
    window.addEventListener("focus", onBack);
    document.addEventListener("visibilitychange", onBack);
    return () => {
      window.removeEventListener("focus", onBack);
      document.removeEventListener("visibilitychange", onBack);
    };
  }, [waitingForAgent, onRefreshAgents]);
  const goToSection = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
  // Pay Me errors (ours or the API's "payment_methods.<i>.<field>"), first one wins.
  const payError = Object.entries(errors).find(([k]) => k.startsWith("payment_methods"))?.[1];
  const setPhone = (i: number, patch: Partial<CardPhone>) =>
    set((f) => ({ additional_phones: patchAt(f.additional_phones ?? [], i, patch) }));
  const extraEmails = form.additional_emails ?? [];
  const setEmail = (i: number, patch: Partial<CardEmail>) =>
    set((f) => ({ additional_emails: patchAt(f.additional_emails ?? [], i, patch) }));
  const accent = /^#[0-9a-f]{6}$/i.test(form.color_code) ? form.color_code.toLowerCase() : "#161616";
  const customAccent = !ACCENTS.includes(accent);

  return (
    <>
      <FormSection
        id="card-basics"
        icon={UserRound}
        title="Basics"
        subtitle="Your identity on the card"
        hasError={errIn("card_name", "image_url", "full_name", "username", "job_title", "company_name", "tagline", "color_code")}
      >
        {(cardName || !!form.card_name) && (
          <Field label="Card name" error={err("card_name")}>
            <input
              value={form.card_name ?? ""}
              maxLength={40}
              placeholder="For example, Personal card or Official card"
              onChange={(e) => set({ card_name: e.target.value })}
            />
            <small className="field-help">Only you can see this name. It helps you tell your cards apart.</small>
          </Field>
        )}

        {/* Profile photo: round preview, with Upload / Remove beside it. */}
        <div className="photo-row">
          <button
            type="button"
            className="photo-avatar"
            disabled={uploading}
            aria-label={hasPhoto ? "Change profile photo" : "Add profile photo"}
            onClick={() => fileRef.current?.click()}
          >
            <span className="photo-avatar-img">
              {hasPhoto ? (
                <img src={form.image_url} alt="" onError={() => setBrokenUrl(form.image_url)} />
              ) : (
                <User size={34} strokeWidth={1.6} aria-hidden="true" />
              )}
            </span>
            <span className="photo-avatar-cam" aria-hidden="true">
              <Camera size={13} />
            </span>
            {uploading && <span className="avatar-picker-busy" aria-hidden="true" />}
          </button>
          <div className="photo-copy">
            <strong>Profile photo</strong>
            <p>A clear photo helps people recognise you.</p>
            <div className="photo-actions">
              <button type="button" className="pill-btn" disabled={uploading} onClick={() => fileRef.current?.click()}>
                <Upload size={14} aria-hidden="true" /> {uploading ? "Uploading…" : hasPhoto ? "Change photo" : "Upload photo"}
              </button>
              {form.image_url && !uploading && (
                <button type="button" className="text-btn" onClick={() => set({ image_url: "" })}>
                  Remove
                </button>
              )}
            </div>
            {err("image_url") && <small className="err">{err("image_url")}</small>}
          </div>
          <input
            ref={fileRef}
            hidden
            type="file"
            accept="image/*"
            onChange={(e) => {
              const file = e.target.files?.[0];
              e.target.value = ""; // allow picking the same file again
              void pickImage(file, "photo", "photo", (url) => set({ image_url: url }));
            }}
          />
        </div>

        <Field label="Full name" required error={err("full_name")}>
          <input value={form.full_name} placeholder="Enter your full name" onChange={(e) => set({ full_name: e.target.value })} />
        </Field>
        {/* Every plan picks its link when the card is created; it's read-only after that. */}
        <UsernameField
          locked={usernameLocked}
          value={usernameLocked ? form.username || savedUsername || "" : form.username}
          onChange={(username) => set({ username })}
          fullName={form.full_name}
          companyName={form.company_name}
          savedUsername={savedUsername}
          error={err("username")}
        />
        <div className="row two">
          <Field label="Job title" required error={err("job_title")}>
            <input
              value={form.job_title}
              placeholder="Your job title"
              // An older, longer title stays editable so it can be shortened.
              maxLength={form.job_title.length > JOB_TITLE_MAX ? undefined : JOB_TITLE_MAX}
              aria-describedby="role-count"
              onChange={(e) => set({ job_title: e.target.value })}
            />
          </Field>
          <Field label="Company" required error={err("company_name")}>
            <input
              value={form.company_name}
              placeholder="Your company"
              maxLength={form.company_name.length > COMPANY_MAX ? undefined : COMPANY_MAX}
              aria-describedby="role-count"
              onChange={(e) => set({ company_name: e.target.value })}
            />
          </Field>
        </div>
        {(() => {
          // Job title + company make the line under the name: shown in full up to ROLE_MAX.
          const len = roleLength(form);
          const over = len > ROLE_MAX;
          return (
            <div id="role-count" className={`ven-count role-count${over ? " is-over" : len >= ROLE_MAX - 10 ? " is-near" : ""}`}>
              <span>
                {over
                  ? `Too long to show in full under your name. Shorten it by ${len - ROLE_MAX}.`
                  : "Job title and company together, shown in full under your name."}
              </span>
              <span className="ven-count-num">
                {len}/{ROLE_MAX}
              </span>
            </div>
          );
        })()}
        <Field label="Tagline" error={err("tagline")}>
          <span className="textarea-wrap">
            <textarea
              rows={3}
              maxLength={TAGLINE_MAX}
              value={form.tagline}
              placeholder="A short line about what you do (optional)"
              onChange={(e) => set({ tagline: e.target.value })}
            />
            <span className={`textarea-count${form.tagline.length > TAGLINE_MAX ? " is-over" : ""}`} aria-hidden="true">
              {form.tagline.length} / {TAGLINE_MAX}
            </span>
          </span>
          <small className="field-help">One short line about you, shown under your name and title.</small>
        </Field>
        <TaglineIdeas title={form.job_title} company={form.company_name} current={form.tagline} onPick={(tagline) => set({ tagline })} />

        <div className="field">
          <span>Accent colour</span>
          <small className="field-help">Colours your card’s main button and the line under your title.</small>
          <div className="swatches" role="radiogroup" aria-label="Accent colour">
            {ACCENTS.map((c) => (
              <button
                key={c}
                type="button"
                role="radio"
                aria-checked={accent === c}
                aria-label={c}
                className={`swatch${accent === c ? " is-on" : ""}`}
                style={{ background: c }}
                onClick={() => set({ color_code: c })}
              >
                {accent === c && <Check size={15} strokeWidth={3} aria-hidden="true" />}
              </button>
            ))}
            {customAccent && (
              <button type="button" role="radio" aria-checked className="swatch is-on" style={{ background: accent }} aria-label={`Custom ${accent}`} onClick={() => colorRef.current?.click()}>
                <Check size={15} strokeWidth={3} aria-hidden="true" />
              </button>
            )}
            <button type="button" className="swatch swatch-add" aria-label="Choose another colour" onClick={() => colorRef.current?.click()}>
              <Plus size={16} aria-hidden="true" />
            </button>
            <input ref={colorRef} type="color" className="swatch-input" value={accent} tabIndex={-1} aria-hidden="true" onChange={(e) => set({ color_code: e.target.value })} />
          </div>
          {err("color_code") && <small className="err">{err("color_code")}</small>}
        </div>
      </FormSection>

      <FormSection
        id="card-contact"
        icon={Phone}
        title="Contact"
        subtitle="These details show as your primary contact on your card."
        hasError={errIn("country_code", "phone_number", "additional_phones", "email", "additional_emails", "website")}
      >
        <div className="field">
          <span>Phone number</span>
          <div className="phone-row">
            <CountryCodeSelect value={form.country_code} onChange={(country_code) => set({ country_code })} />
            <input value={form.phone_number} placeholder="Phone number" inputMode="tel" aria-label="Phone number" onChange={(e) => set({ phone_number: e.target.value })} />
            <button
              type="button"
              role="switch"
              aria-checked={form.is_whatsapp_number}
              aria-label="This number is on WhatsApp"
              className={`wa-switch${form.is_whatsapp_number ? " is-on" : ""}`}
              onClick={() => set({ is_whatsapp_number: !form.is_whatsapp_number })}
            >
              <WhatsAppIcon mono size={18} />
              <span className="wa-switch-track" aria-hidden="true">
                <span className="wa-switch-knob" />
              </span>
            </button>
          </div>
          <span className={`wa-note${form.is_whatsapp_number ? " is-on" : ""}`}>
            {form.is_whatsapp_number ? (
              <>
                <Check size={12} strokeWidth={3} aria-hidden="true" /> This number is on WhatsApp
              </>
            ) : (
              "Turn on if people can message this number on WhatsApp"
            )}
          </span>
          {(err("country_code") || err("phone_number")) && <small className="err">{err("country_code") || err("phone_number")}</small>}
        </div>

        {CARD_EXTRAS &&
          extraPhones.map((p, i) => (
            <div className="xphone" key={i}>
              <div className="xphone-head">
                <select aria-label="Number label" value={p.label} onChange={(e) => setPhone(i, { label: e.target.value as PhoneLabel })}>
                  {PHONE_LABELS.map((l) => (
                    <option key={l.value} value={l.value}>
                      {l.label}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  className="xphone-x"
                  aria-label="Remove this number"
                  onClick={() => set((f) => ({ additional_phones: (f.additional_phones ?? []).filter((_, j) => j !== i) }))}
                >
                  <X size={15} />
                </button>
              </div>
              <div className="phone-row">
                <CountryCodeSelect value={p.country_code} onChange={(country_code) => setPhone(i, { country_code })} />
                <input value={p.phone_number} placeholder="Phone number" inputMode="tel" aria-label="Phone number" onChange={(e) => setPhone(i, { phone_number: e.target.value })} />
                <button
                  type="button"
                  role="switch"
                  aria-checked={p.is_whatsapp_number}
                  aria-label="This number is on WhatsApp"
                  className={`wa-switch${p.is_whatsapp_number ? " is-on" : ""}`}
                  onClick={() => setPhone(i, { is_whatsapp_number: !p.is_whatsapp_number })}
                >
                  <WhatsAppIcon mono size={18} />
                  <span className="wa-switch-track" aria-hidden="true">
                    <span className="wa-switch-knob" />
                  </span>
                </button>
              </div>
              {err(`additional_phones.${i}.phone_number`) && <small className="err">{err(`additional_phones.${i}.phone_number`)}</small>}
            </div>
          ))}
        {CARD_EXTRAS && extraPhones.length < MAX_ADDITIONAL_PHONES && (
          <button
            type="button"
            className="dash-btn"
            onClick={() =>
              set((f) => ({
                additional_phones: [
                  ...(f.additional_phones ?? []),
                  { label: (f.additional_phones ?? []).length ? "mobile" : "work", country_code: f.country_code || "+91", phone_number: "", is_whatsapp_number: false },
                ],
              }))
            }
          >
            <Plus size={14} aria-hidden="true" /> Add another number
          </button>
        )}

        <Field label="Email" error={err("email")}>
          <span className="icon-input">
            <Mail size={16} aria-hidden="true" />
            <input type="email" value={form.email} placeholder="you@company.com" onChange={(e) => set({ email: e.target.value })} />
          </span>
        </Field>

        {/* More emails (optional), e.g. a personal and an official one, like extra numbers. */}
        {extraEmails.map((m, i) => (
          <div className="xphone" key={i}>
            <div className="xphone-head">
              <select aria-label="Email label" value={m.label} onChange={(e) => setEmail(i, { label: e.target.value as EmailLabel })}>
                {EMAIL_LABELS.map((l) => (
                  <option key={l.value} value={l.value}>
                    {l.label}
                  </option>
                ))}
              </select>
              <button
                type="button"
                className="xphone-x"
                aria-label="Remove this email"
                onClick={() => set((f) => ({ additional_emails: (f.additional_emails ?? []).filter((_, j) => j !== i) }))}
              >
                <X size={15} />
              </button>
            </div>
            <span className="icon-input">
              <Mail size={16} aria-hidden="true" />
              <input type="email" value={m.email} placeholder="another@email.com" aria-label="Email" onChange={(e) => setEmail(i, { email: e.target.value })} />
            </span>
            {err(`additional_emails.${i}.email`) && <small className="err">{err(`additional_emails.${i}.email`)}</small>}
          </div>
        ))}
        {CARD_EXTRAS && extraEmails.length < MAX_ADDITIONAL_EMAILS && (
          <button
            type="button"
            className="dash-btn"
            onClick={() =>
              set((f) => ({
                additional_emails: [...(f.additional_emails ?? []), { label: (f.additional_emails ?? []).length ? "other" : "personal", email: "" }],
              }))
            }
          >
            <Plus size={14} aria-hidden="true" /> Add another email
          </button>
        )}
        <Field label="Website" error={err("website")}>
          <span className="icon-input">
            <Globe size={16} aria-hidden="true" />
            <input
              value={form.website}
              placeholder="yourcompany.com"
              // No type="url": the browser would reject "www.x.com" without https://.
              inputMode="url"
              autoCapitalize="none"
              autoCorrect="off"
              spellCheck={false}
              onChange={(e) => set({ website: e.target.value })}
              // Shows the link as it will be saved ("www.x.com" → "https://www.x.com").
              onBlur={() => isWebLink(form.website) && set({ website: httpsLink(form.website) })}
            />
          </span>
        </Field>
      </FormSection>

      {CARD_EXTRAS && (
        <FormSection id="card-payme" icon={Wallet} title="Pay Me" subtitle="Let people pay you from your card" hasError={!!payError}>
          <PayMeEditor
            value={form.payment_methods ?? []}
            update={(fn) => set((f) => ({ payment_methods: fn(f.payment_methods ?? []) }))}
            onQrFile={(file) => onImageFile(file, "logo")}
          />
          {payError && <small className="err">{payError}</small>}
        </FormSection>
      )}

      {agents !== null && (
        <FormSection id="card-ai" icon={Sparkles} title="AI Manager" subtitle="Optional. You can add it later" hasError={errIn("agent_id")}>
          <Field label="AI agent" error={err("agent_id")}>
            <select value={form.agent_id} onChange={(e) => set({ agent_id: e.target.value })}>
              <option value="">{agentsLoading && agents.length === 0 ? "Loading agents…" : "No agent, add later"}</option>
              {agents.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.name}
                  {a.status && a.status !== "Published" ? " (not published)" : ""}
                </option>
              ))}
              {form.agent_id && !agentKnown && <option value={form.agent_id}>{form.agent_id}</option>}
            </select>
          </Field>
          <small className="field-help">Choose an AI agent to let visitors talk to your AI directly from your card. Leave it empty and the button is simply hidden.</small>
          {agents.length === 0 && !agentsLoading && <small className="field-help">You don’t have any AI employees yet. Create one later and come back to add it.</small>}
        </FormSection>
      )}

      {CARD_EXTRAS && (
        <FormSection icon={Star} title="Featured button" subtitle="Shown big at the top of your card">
          <div className="hl-grid" role="radiogroup" aria-label="Featured button">
            {HIGHLIGHTS.map((h) => {
              const ok = highlightAvailable[h.id];
              const on = chosenHighlight === h.id;
              return (
                <button
                  key={h.id}
                  type="button"
                  role="radio"
                  aria-checked={on}
                  className={`hl-opt${on ? " is-on" : ""}`}
                  onClick={() => set({ highlight: h.id })}
                >
                  <h.Icon size={17} aria-hidden="true" />
                  {/* Name over a "Set up" hint, so narrow tiles never squeeze or break the name. */}
                  <span className="hl-txt">
                    <span className="hl-name">{h.label}</span>
                    {!ok && !on && <span className="hl-setup">Set up</span>}
                  </span>
                  {on && (
                    <span className="hl-check" aria-hidden="true">
                      <Check size={13} strokeWidth={3} />
                    </span>
                  )}
                </button>
              );
            })}
          </div>
          {setupNote && (
            <div className="hl-note" role="status">
              <Info size={15} aria-hidden="true" />
              <span>
                <b>One more step.</b> {setupNote.text}{" "}
                {!setupNote.agent && (featuredOnCard === "ai" ? "Until then, your card features your AI Manager." : "Until then, your card shows no featured button.")}
                {setupNote.agent === "pick" && agents && (
                  <span className="hl-note-action">
                    <select className="hl-agent" aria-label="AI agent" value={form.agent_id} onChange={(e) => set({ agent_id: e.target.value })}>
                      <option value="">Select an AI agent</option>
                      {agents.map((a) => (
                        <option key={a.id} value={a.id}>
                          {a.name}
                          {a.status && a.status !== "Published" ? " (not published)" : ""}
                        </option>
                      ))}
                    </select>
                  </span>
                )}
                {setupNote.agent === "create" && (
                  <span className="hl-note-action">
                    <a className="btn small" href="/agents" target="_blank" rel="noopener noreferrer">
                      Create an AI agent
                    </a>
                    {onRefreshAgents && (
                      <button type="button" className="text-btn" onClick={onRefreshAgents}>
                        I’ve created one
                      </button>
                    )}
                  </span>
                )}
                {setupNote.action && (
                  <span className="hl-note-action">
                    {setupNote.action.href ? (
                      <a className="btn small" href={setupNote.action.href} target="_blank" rel="noopener noreferrer">
                        {setupNote.action.label}
                      </a>
                    ) : (
                      <button type="button" className="btn small" onClick={() => goToSection(setupNote.action!.section!)}>
                        {setupNote.action.label}
                      </button>
                    )}
                  </span>
                )}
              </span>
            </div>
          )}
          <small className="field-help">Pick the main action visitors see first. The others stay in the row of icons under it.</small>
        </FormSection>
      )}

      <FormSection icon={Share2} title="Social links" subtitle={videoLocked ? "Add your social profiles" : "Add your social profiles and a video"} hasError={errIn("social_media", "video_url")}>
        <SocialLinksEditor
          value={form.social_media}
          onChange={(social_media) => set({ social_media })}
          errorFor={(i) => err(`social_media.${i}.url`) || err(`social_media.${i}.username`) || err(`social_media.${i}.type`)}
          video={form.video_url}
          onVideo={(video_url) => set({ video_url })}
          onVideoFile={onVideoFile}
          videoLocked={videoLocked}
          onVideoUpgrade={onUpgrade}
        />
        {err("video_url") && <small className="err">{err("video_url")}</small>}
      </FormSection>

      <FormSection
        icon={Layers}
        title="My Projects"
        subtitle={CARD_EXTRAS ? "Companies, catalogs, PDFs, menus and portfolios" : "Companies or projects"}
        hasError={errIn("ventures")}
      >
        <VenturesEditor
          basic={!CARD_EXTRAS}
          value={form.ventures}
          update={(fn) => set((f) => ({ ventures: fn(f.ventures) }))}
          busyKey={busy}
          onPickLogo={(i, file) => {
            // Large opens straight on the banner crop; Small / Medium on the logo crops.
            const large = form.ventures[i]?.logo_size === "l";
            void pickImage(
              file,
              large ? "banner" : "logo",
              `logo-${i}`,
              (url) => set((f) => ({ ventures: patchAt(f.ventures, i, { logo_url: url }) })),
              large ? BANNER_EDIT : VENTURE_IMAGE_EDIT,
            );
          }}
          onCropImage={async (i, size) => {
            // Re-crop the image already on the card (e.g. to fit the Large banner).
            const src = form.ventures[i]?.logo_url;
            if (!src) return;
            try {
              const blob = await (await fetch(src, { mode: "cors", cache: "no-store" })).blob();
              if (!blob.type.startsWith("image/")) throw new Error("not an image");
              const file = new File([blob], `project-${i + 1}.${blob.type === "image/png" ? "png" : "jpg"}`, { type: blob.type });
              const large = size === "l";
              await pickImage(
                file,
                large ? "banner" : "logo",
                `logo-${i}`,
                (url) => set((f) => ({ ventures: patchAt(f.ventures, i, { logo_url: url }) })),
                large ? BANNER_EDIT : VENTURE_IMAGE_EDIT,
              );
            } catch {
              onDocumentError("Couldn’t open this image to crop it. Upload it again and crop it in the editor.");
            }
          }}
          onDocumentFile={onDocumentFile}
          onDocumentError={onDocumentError}
          errorFor={(i) =>
            err(`ventures.${i}.name`) ||
            err(`ventures.${i}.url`) ||
            err(`ventures.${i}.logo_url`) ||
            err(`ventures.${i}.type`) ||
            err(`ventures.${i}.logo_size`) ||
            err(`ventures.${i}.description`)
          }
        />
      </FormSection>
    </>
  );
}
