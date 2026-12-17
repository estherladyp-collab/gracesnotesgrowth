import { cronAuthorized, json } from "@/lib/api";
import { purgeExpired } from "@/lib/store/repo";
import { site } from "@/config/site";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  if (!cronAuthorized(req)) return json({ error: "unauthorized" }, 401);
  return json(await purgeExpired(site.retention));
}
