// No Next.js 16 o antigo "middleware.ts" se chama "proxy.ts".
import type { NextRequest } from "next/server";
import { updateSession } from "@/lib/supabase/proxy";

export async function proxy(request: NextRequest) {
  return updateSession(request);
}

export const config = {
  // Só onde há sessão envolvida; o site público continua estático.
  matcher: ["/admin/:path*", "/login", "/auth/:path*"],
};
