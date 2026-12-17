import { NextResponse, type NextRequest } from "next/server";

/** HTTP Basic auth for /admin and /api/admin. Username: admin. Password: ADMIN_PASSWORD. Disabled (403) when not configured. */
export function middleware(req: NextRequest) {
  const pw = process.env.ADMIN_PASSWORD;
  if (!pw || pw.length < 12) return new NextResponse("Admin is disabled. Set ADMIN_PASSWORD (min 12 chars).", { status: 403 });
  const auth = req.headers.get("authorization") ?? "";
  if (auth.startsWith("Basic ")) {
    const [user, ...rest] = atob(auth.slice(6)).split(":");
    if (user === "admin" && rest.join(":") === pw) return NextResponse.next();
  }
  return new NextResponse("Authentication required", { status: 401, headers: { "WWW-Authenticate": 'Basic realm="Grace Notes admin"' } });
}

export const config = { matcher: ["/admin/:path*", "/api/admin/:path*"] };
