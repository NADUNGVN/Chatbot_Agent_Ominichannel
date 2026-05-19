import { NextResponse, type NextRequest } from "next/server";

import { ensureWorkspaceForUser } from "@/lib/workspace/bootstrap";
import { createClient } from "@/lib/supabase/server";

export async function GET(request: NextRequest) {
  const requestUrl = new URL(request.url);
  const code = requestUrl.searchParams.get("code");
  const next = requestUrl.searchParams.get("next") || "/app";
  const safeNext = next.startsWith("/") ? next : "/app";

  if (!code) {
    return NextResponse.redirect(new URL("/login?error=callback", request.url));
  }

  const supabase = await createClient();

  if (!supabase) {
    return NextResponse.redirect(new URL("/login?setup=missing", request.url));
  }

  const { error } = await supabase.auth.exchangeCodeForSession(code);

  if (error) {
    return NextResponse.redirect(new URL("/login?error=callback", request.url));
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (user) {
    await ensureWorkspaceForUser(supabase, user);
  }

  return NextResponse.redirect(new URL(safeNext, request.url));
}
