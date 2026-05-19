import { WarningCircle } from "@phosphor-icons/react/dist/ssr";

export function SetupRequired() {
  return (
    <main className="grid min-h-[100dvh] place-items-center bg-slate-50 px-4">
      <section className="w-full max-w-xl rounded-[2rem] border border-slate-200 bg-white p-8 surface-shadow">
        <div className="mb-5 grid size-12 place-items-center rounded-2xl bg-amber-50 text-amber-700">
          <WarningCircle className="size-6" weight="regular" />
        </div>
        <h1 className="text-2xl font-semibold tracking-tight">
          Thiếu cấu hình Supabase
        </h1>
        <p className="mt-3 text-sm leading-6 text-slate-600">
          Tạo `apps/web/.env.local` từ `.env.example`, điền
          `NEXT_PUBLIC_SUPABASE_URL` và `NEXT_PUBLIC_SUPABASE_ANON_KEY`, sau đó
          chạy lại app.
        </p>
      </section>
    </main>
  );
}
