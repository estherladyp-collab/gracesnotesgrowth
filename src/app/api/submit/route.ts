import { handleSubmit } from "@/lib/submit";
import { json } from "@/lib/api";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  try {
    return await handleSubmit(req);
  } catch (e) {
    console.error("submit failed", e);
    return json({ error: "Something went wrong on our side. Please try again in a moment." }, 500);
  }
}
