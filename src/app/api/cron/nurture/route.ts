import { cronAuthorized, json } from "@/lib/api";
import { runNurture } from "@/lib/email/flows";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

export async function GET(req: Request) {
  if (!cronAuthorized(req)) return json({ error: "unauthorized" }, 401);
  return json(await runNurture());
}
