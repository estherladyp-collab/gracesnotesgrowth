import crypto from "node:crypto";

function secret() {
  const s = process.env.APP_SECRET;
  if (!s || s.length < 16) {
    if (process.env.NODE_ENV === "production") throw new Error("APP_SECRET must be set (min 16 chars).");
    return "dev-only-secret-change-me";
  }
  return s;
}

const b64 = (b: Buffer) => b.toString("base64url");

/** Signed, expiring token: base64url(payload).base64url(hmac). Purpose-bound so tokens can't be reused across flows. */
export function signToken(purpose: string, data: string, ttlSeconds?: number): string {
  const exp = ttlSeconds ? Math.floor(Date.now() / 1000) + ttlSeconds : 0;
  const payload = b64(Buffer.from(JSON.stringify({ p: purpose, d: data, e: exp })));
  const sig = b64(crypto.createHmac("sha256", secret()).update(payload).digest());
  return `${payload}.${sig}`;
}

export function verifyToken(purpose: string, token: string | null | undefined): string | null {
  if (!token || typeof token !== "string") return null;
  const [payload, sig] = token.split(".");
  if (!payload || !sig) return null;
  const expected = crypto.createHmac("sha256", secret()).update(payload).digest();
  let given: Buffer;
  try {
    given = Buffer.from(sig, "base64url");
  } catch {
    return null;
  }
  if (given.length !== expected.length || !crypto.timingSafeEqual(given, expected)) return null;
  try {
    const { p, d, e } = JSON.parse(Buffer.from(payload, "base64url").toString());
    if (p !== purpose) return null;
    if (e && e < Math.floor(Date.now() / 1000)) return null;
    return d as string;
  } catch {
    return null;
  }
}

export const hashIp = (ip: string) =>
  crypto.createHash("sha256").update(secret() + "|" + ip).digest("hex").slice(0, 24);
