const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function isValidEmail(v: unknown): v is string {
  return typeof v === "string" && v.length <= 254 && EMAIL_RE.test(v.trim());
}

export function cleanName(v: unknown): string | null {
  if (typeof v !== "string") return null;
  const t = v.replace(/[<>\u0000-\u001f]/g, "").trim().slice(0, 60);
  return t || null;
}

export function cleanUtm(v: unknown): string | null {
  return typeof v === "string" && v ? v.replace(/[^\w\-.~ %+]/g, "").slice(0, 100) : null;
}
