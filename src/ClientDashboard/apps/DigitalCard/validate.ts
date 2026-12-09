import { TAGLINE_MAX } from "./taglineTemplates";
import type { CardData } from "./types";
import { usernameProblem } from "./username";
import { DESCRIPTION_MAX, ventureKind } from "./ventureKinds";
import { payMethodProblem } from "./payMe";
import { isWebLink } from "../../../services/businessCardAPI";

/** The line under the name ("Job title, Company") fits 3 lines on the narrowest card at this length. */
export const ROLE_MAX = 80;
export const JOB_TITLE_MAX = 50;
export const COMPANY_MAX = 70;
/** Length of that line as the card shows it. */
export const roleLength = (f: Pick<CardData, "job_title" | "company_name">) =>
  [f.job_title.trim(), f.company_name.trim()].filter(Boolean).join(", ").length;

/** Mirrors the API's Joi rules so most mistakes are caught before the request. */
export function validateCard(f: CardData, opts: { skipUsername?: boolean } = {}): Record<string, string> {
  const e: Record<string, string> = {};
  const name = f.full_name.trim();
  if (!name) e.full_name = "Full name is required";
  else if (name.length < 2) e.full_name = "Full name must be at least 2 characters";
  else if (name.length > 100) e.full_name = "Full name must be at most 100 characters";
  if (!f.job_title.trim()) e.job_title = "Job title is required";
  else if (f.job_title.trim().length > JOB_TITLE_MAX) e.job_title = `Keep your job title to ${JOB_TITLE_MAX} characters or less`;
  if (!f.company_name.trim()) e.company_name = "Company name is required";
  else if (f.company_name.trim().length > COMPANY_MAX) e.company_name = `Keep the company name to ${COMPANY_MAX} characters or less`;
  // Together they're the line under the name, shown in full on up to 3 lines.
  const over = roleLength(f) - ROLE_MAX;
  if (over > 0 && !e.job_title && !e.company_name)
    e.company_name = `Job title and company are too long to show in full. Shorten them by ${over} character${over === 1 ? "" : "s"}.`;
  // Existing cards can't change their username, so it isn't re-checked when editing.
  const usernameIssue = opts.skipUsername
    ? ""
    : !(f.username ?? "").trim()
      ? "Choose a username. It becomes your card's link."
      : usernameProblem(f.username ?? "");
  if (usernameIssue) e.username = usernameIssue;
  if (f.tagline.trim().length > TAGLINE_MAX) e.tagline = `Keep your tagline to ${TAGLINE_MAX} characters or less (it's ${f.tagline.trim().length} now)`;
  // A "data:" photo is a local draft — it gets uploaded (and replaced by a short URL) on save.
  if (!f.image_url.startsWith("data:") && f.image_url.length > 500) e.image_url = "Image URL must be at most 500 characters";
  if (!/^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(f.color_code)) e.color_code = "Color code must be a hex color such as #ffffff";
  if (f.country_code.length > 8) e.country_code = "Max 8 characters";
  if (f.phone_number.length > 20) e.phone_number = "Max 20 characters";
  (f.payment_methods ?? []).forEach((m, i) => {
    const problem = payMethodProblem(m);
    if (problem) e[`payment_methods.${i}`] = `${m.label || "A payment option"}: ${problem}`;
  });
  (f.additional_emails ?? []).forEach((m, i) => {
    const v = m.email.trim();
    if (!v) e[`additional_emails.${i}.email`] = "Enter the email, or remove this row";
    else if (v.length > 254) e[`additional_emails.${i}.email`] = "Max 254 characters";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) e[`additional_emails.${i}.email`] = "Enter a valid email address";
  });
  (f.additional_phones ?? []).forEach((p, i) => {
    if (!p.phone_number.trim()) e[`additional_phones.${i}.phone_number`] = "Enter the number, or remove this row";
    else if (p.phone_number.length > 20) e[`additional_phones.${i}.phone_number`] = "Max 20 characters";
    else if (p.phone_number.replace(/\D/g, "").length < 5) e[`additional_phones.${i}.phone_number`] = "That number looks too short";
  });
  if (f.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email.trim())) e.email = "Enter a valid email";
  // https:// is added on save, so "www.yourcompany.com" or "yourcompany.com" is fine as typed.
  if (f.website.length > 500) e.website = "Website must be at most 500 characters";
  else if (f.website.trim() && !isWebLink(f.website)) e.website = "Enter a website like yourcompany.com";
  f.social_media.forEach((s, i) => {
    if (s.url.length > 500) e[`social_media.${i}.url`] = "Max 500 characters";
    if (s.username.length > 100) e[`social_media.${i}.username`] = "Max 100 characters";
  });
  f.ventures.forEach((v, i) => {
    if (!v.name.trim()) e[`ventures.${i}.name`] = `Give this ${ventureKind(v.type).label.toLowerCase()} a name`;
    else if (v.name.trim().length > 150) e[`ventures.${i}.name`] = "Max 150 characters";
    if (v.type && v.type !== "venture" && !v.url.trim()) e[`ventures.${i}.url`] = "Add a link or upload a PDF";
    if ((v.description ?? "").trim().length > DESCRIPTION_MAX)
      e[`ventures.${i}.description`] = `Keep the description to ${DESCRIPTION_MAX} characters so it shows in full on your card`;
    if (v.url.length > 500) e[`ventures.${i}.url`] = "Max 500 characters";
    // Same as the photo: a "data:" logo is a local draft, uploaded and replaced by a URL on save.
    if (!v.logo_url.startsWith("data:") && v.logo_url.length > 500) e[`ventures.${i}.logo_url`] = "Max 500 characters";
  });
  return e;
}
