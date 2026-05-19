import { redirect } from "next/navigation";

import { AppShell } from "@/components/app-shell";
import { SetupRequired } from "@/components/setup-required";
import { getSupabasePublicConfig } from "@/lib/env";
import { createClient } from "@/lib/supabase/server";
import { ensureWorkspaceForUser } from "@/lib/workspace/bootstrap";

export const dynamic = "force-dynamic";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { isConfigured } = getSupabasePublicConfig();

  if (!isConfigured) {
    return <SetupRequired />;
  }

  const supabase = await createClient();

  if (!supabase) {
    return <SetupRequired />;
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const workspace = await ensureWorkspaceForUser(supabase, user);

  return (
    <AppShell
      user={{
        email: user.email,
        fullName:
          typeof user.user_metadata?.full_name === "string"
            ? user.user_metadata.full_name
            : null,
      }}
      workspace={workspace}
    >
      {children}
    </AppShell>
  );
}
