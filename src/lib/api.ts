export const json = (data: unknown, status = 200) =>
  new Response(JSON.stringify(data), { status, headers: { "Content-Type": "application/json", "Cache-Control": "no-store" } });

export function cronAuthorized(req: Request): boolean {
  const s = process.env.CRON_SECRET;
  if (!s) return process.env.NODE_ENV !== "production"; // locally allowed, in production a secret is required
  return req.headers.get("authorization") === `Bearer ${s}`;
}
