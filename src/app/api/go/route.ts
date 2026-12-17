import { verifyToken } from "@/lib/security/tokens";
import { logClick } from "@/lib/store/repo";
import { site } from "@/config/site";

export const dynamic = "force-dynamic";

/** Click-tracked redirect used in emails. Destinations are fixed (report / guide) so it can't be abused as an open redirect. */
export async function GET(req: Request) {
  const data = verifyToken("go", new URL(req.url).searchParams.get("t"));
  if (!data) return Response.redirect(site.url, 302);
  const [leadId, type, dest, reportToken] = data.split("|");
  try { await logClick(leadId, type, dest); } catch (e) { console.error("click log failed", e); }
  const target = dest === "report" && reportToken ? `${site.url}/report/${reportToken}?src=email` : `${site.url}/guide?src=email`;
  return Response.redirect(target, 302);
}
