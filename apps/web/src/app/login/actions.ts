"use server";

import { redirect } from "next/navigation";

import { getSiteUrl } from "@/lib/env";
import { createClient } from "@/lib/supabase/server";

export type EmailOtpState = {
  status: "idle" | "success" | "error";
  message: string;
};

export async function signInWithGoogle() {
  const supabase = await createClient();

  if (!supabase) {
    redirect("/login?setup=missing");
  }

  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: "google",
    options: {
      redirectTo: `${getSiteUrl()}/auth/callback?next=/app`,
      queryParams: {
        access_type: "offline",
        prompt: "consent",
      },
    },
  });

  if (error || !data.url) {
    redirect("/login?error=oauth");
  }

  redirect(data.url);
}

export async function signInWithEmailOtp(
  _previousState: EmailOtpState,
  formData: FormData
): Promise<EmailOtpState> {
  const email = String(formData.get("email") || "").trim().toLowerCase();

  if (!email || !email.includes("@")) {
    return {
      status: "error",
      message: "Nhập email hợp lệ để nhận liên kết đăng nhập.",
    };
  }

  const supabase = await createClient();

  if (!supabase) {
    return {
      status: "error",
      message: "Supabase chưa được cấu hình trong môi trường chạy app.",
    };
  }

  const { error } = await supabase.auth.signInWithOtp({
    email,
    options: {
      emailRedirectTo: `${getSiteUrl()}/auth/callback?next=/app`,
    },
  });

  if (error) {
    return {
      status: "error",
      message: "Không gửi được liên kết đăng nhập. Kiểm tra cấu hình Supabase.",
    };
  }

  return {
    status: "success",
    message: "Đã gửi liên kết đăng nhập. Hãy kiểm tra hộp thư email của bạn.",
  };
}
