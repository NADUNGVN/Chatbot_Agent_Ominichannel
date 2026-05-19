"use client";

import { createBrowserClient } from "@supabase/ssr";

import { getSupabasePublicConfig } from "@/lib/env";

export function createClient() {
  const { url, anonKey, isConfigured } = getSupabasePublicConfig();

  if (!isConfigured || !url || !anonKey) {
    throw new Error("Supabase public environment variables are missing.");
  }

  return createBrowserClient(url, anonKey);
}
