import { json } from "@/lib/api";
import { exportLeadData } from "@/lib/store/repo";

export const dynamic = "force-dynamic";

/** Protected by middleware (HTTP Basic auth with ADMIN_PASSWORD). GDPR Art. 15/20 export. */
export async function GET(req: Request) {
  const email = new URL(req.url).searchParams.get("email");
  if (!email) return json({ error: "email required" }, 400);
  const data = await exportLeadData(email);
  return data ? json(data) : json({ error: "not found" }, 404);
}
