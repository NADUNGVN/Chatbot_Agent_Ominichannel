import type { SupabaseClient, User } from "@supabase/supabase-js";

type WorkspaceSummary = {
  id: string;
  name: string;
  slug: string | null;
  role: string;
};

function getProfileName(user: User) {
  const metadataName =
    typeof user.user_metadata?.full_name === "string"
      ? user.user_metadata.full_name
      : null;

  if (metadataName) {
    return metadataName;
  }

  return user.email?.split("@")[0] || "Workspace owner";
}

function buildWorkspaceSlug(user: User) {
  return `workspace-${user.id.slice(0, 8)}`;
}

export async function ensureWorkspaceForUser(
  supabase: SupabaseClient,
  user: User
): Promise<WorkspaceSummary | null> {
  await supabase.from("profiles").upsert({
    id: user.id,
    email: user.email,
    full_name: getProfileName(user),
    avatar_url:
      typeof user.user_metadata?.avatar_url === "string"
        ? user.user_metadata.avatar_url
        : null,
    updated_at: new Date().toISOString(),
  });

  const { data: membership } = await supabase
    .from("workspace_members")
    .select("role, workspaces(id, name, slug)")
    .eq("user_id", user.id)
    .limit(1)
    .maybeSingle();

  const workspaceRecord = Array.isArray(membership?.workspaces)
    ? membership?.workspaces[0]
    : membership?.workspaces;

  if (workspaceRecord?.id) {
    return {
      id: workspaceRecord.id,
      name: workspaceRecord.name,
      slug: workspaceRecord.slug,
      role: membership?.role || "member",
    };
  }

  const workspaceName = `${getProfileName(user)} Workspace`;
  const { data: workspace, error: workspaceError } = await supabase
    .from("workspaces")
    .insert({
      name: workspaceName,
      slug: buildWorkspaceSlug(user),
      owner_id: user.id,
    })
    .select("id, name, slug")
    .single();

  if (workspaceError || !workspace) {
    return null;
  }

  await supabase.from("workspace_members").insert({
    workspace_id: workspace.id,
    user_id: user.id,
    role: "owner",
  });

  return {
    id: workspace.id,
    name: workspace.name,
    slug: workspace.slug,
    role: "owner",
  };
}
