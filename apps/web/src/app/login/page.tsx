import {
  ArrowRight,
  Buildings,
  GoogleLogo,
  LockKey,
} from "@phosphor-icons/react/dist/ssr";
import { redirect } from "next/navigation";

import { EmailOtpForm } from "@/app/login/email-otp-form";
import { signInWithGoogle } from "@/app/login/actions";
import { getSupabasePublicConfig } from "@/lib/env";
import { getCurrentUser } from "@/lib/supabase/server";

type LoginPageProps = {
  searchParams: Promise<{
    error?: string;
    setup?: string;
  }>;
};

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const user = await getCurrentUser();

  if (user) {
    redirect("/app");
  }

  const params = await searchParams;
  const { isConfigured } = getSupabasePublicConfig();
  const hasSetupWarning = params.setup === "missing" || !isConfigured;
  const hasOAuthError = params.error === "oauth" || params.error === "callback";

  return (
    <main className="min-h-[100dvh] bg-[radial-gradient(circle_at_20%_20%,rgba(15,118,110,0.10),transparent_28%),linear-gradient(135deg,#f8fafc_0%,#eef2f7_100%)] px-4 py-6 text-slate-950 sm:px-6 lg:px-8">
      <div className="mx-auto grid min-h-[calc(100dvh-3rem)] w-full max-w-6xl items-center gap-8 lg:grid-cols-[1.05fr_0.95fr]">
        <section className="order-2 grid gap-8 lg:order-1">
          <div className="inline-flex w-fit items-center gap-2 rounded-full border border-teal-700/15 bg-white/70 px-4 py-2 text-sm font-medium text-teal-900 shadow-sm">
            <Buildings className="size-4" weight="regular" />
            Ominichannel sales workspace
          </div>
          <div className="max-w-2xl">
            <h1 className="text-4xl font-semibold leading-[0.96] tracking-tight text-slate-950 md:text-6xl">
              Quản trị chatbot bán hàng từ một workspace duy nhất.
            </h1>
            <p className="mt-6 max-w-[62ch] text-base leading-7 text-slate-600">
              Kết nối kênh Facebook, đồng bộ dữ liệu kho từ Google Sheet, và
              chuẩn bị nền tảng để mở rộng sang mobile app ở giai đoạn tiếp
              theo.
            </p>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            {[
              "Workspace doanh nghiệp với phân quyền sẵn sàng mở rộng",
              "Cấu hình token nền tảng được xử lý ở server",
              "Template kho cố định cho giai đoạn MVP",
              "Kiến trúc tách biệt để gắn core chatbot sau",
            ].map((item) => (
              <div
                className="rounded-3xl border border-white/80 bg-white/70 p-5 text-sm leading-6 text-slate-700 shadow-[inset_0_1px_0_rgba(255,255,255,0.8)]"
                key={item}
              >
                {item}
              </div>
            ))}
          </div>
        </section>

        <section className="order-1 lg:order-2">
          <div className="surface-shadow rounded-[2rem] border border-white/80 bg-white/90 p-5 shadow-slate-200/70 backdrop-blur sm:p-8">
            <div className="mb-8 flex items-start justify-between gap-4">
              <div>
                <p className="text-sm font-medium uppercase tracking-[0.12em] text-slate-400">
                  Đăng nhập
                </p>
                <h2 className="mt-2 text-2xl font-semibold tracking-tight">
                  Vào dashboard
                </h2>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-3 text-slate-500">
                <LockKey className="size-5" weight="regular" />
              </div>
            </div>

            {hasSetupWarning ? (
              <div className="mb-5 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm leading-6 text-amber-900">
                Thiếu cấu hình Supabase. Hãy tạo `apps/web/.env.local` từ
                `.env.example` trước khi đăng nhập thật.
              </div>
            ) : null}

            {hasOAuthError ? (
              <div className="mb-5 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm leading-6 text-rose-900">
                Phiên đăng nhập không hoàn tất. Thử lại hoặc kiểm tra redirect
                URL trong Supabase.
              </div>
            ) : null}

            <div className="grid gap-4">
              <form action={signInWithGoogle}>
                <button
                  className="flex h-12 w-full items-center justify-center gap-3 rounded-2xl border border-slate-200 bg-white px-5 text-sm font-semibold text-slate-900 transition hover:border-slate-300 hover:bg-slate-50 active:scale-[0.98]"
                  type="submit"
                >
                  <GoogleLogo className="size-5" weight="regular" />
                  Tiếp tục bằng Google
                  <ArrowRight className="size-4 text-slate-400" weight="bold" />
                </button>
              </form>

              <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-3 text-xs uppercase tracking-[0.16em] text-slate-400">
                <span className="h-px bg-slate-200" />
                hoặc
                <span className="h-px bg-slate-200" />
              </div>

              <EmailOtpForm />
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
