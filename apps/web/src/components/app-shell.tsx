import { SignOut } from "@phosphor-icons/react/dist/ssr";

import { signOut } from "@/app/app/actions";
import { AppNav } from "@/components/app-nav";

type AppShellProps = {
  children: React.ReactNode;
  user: {
    email?: string | null;
    fullName?: string | null;
  };
  workspace: {
    name: string;
    role: string;
  } | null;
};

function getInitials(email?: string | null, fullName?: string | null) {
  const source = fullName || email || "User";
  return source
    .split(/\s|@/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");
}

export function AppShell({ children, user, workspace }: AppShellProps) {
  const initials = getInitials(user.email, user.fullName);

  return (
    <div className="min-h-[100dvh] bg-slate-50 text-slate-950">
      <div className="mx-auto grid min-h-[100dvh] max-w-[1500px] lg:grid-cols-[280px_1fr]">
        <aside className="border-b border-slate-200 bg-white/90 px-4 py-4 backdrop-blur lg:sticky lg:top-0 lg:h-[100dvh] lg:border-b-0 lg:border-r lg:px-5 lg:py-6">
          <div className="flex items-center justify-between gap-4 lg:grid">
            <div className="min-w-0">
              <div className="flex items-center gap-3">
                <div className="grid size-10 place-items-center rounded-2xl bg-teal-800 text-sm font-semibold text-white">
                  OC
                </div>
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold">
                    Ominichannel
                  </p>
                  <p className="truncate text-xs text-slate-500">
                    Chatbot workspace
                  </p>
                </div>
              </div>
            </div>
            <div className="hidden pt-6 lg:block">
              <AppNav />
            </div>
          </div>
          <div className="mt-4 overflow-x-auto pb-1 lg:hidden">
            <div className="min-w-max">
              <AppNav />
            </div>
          </div>
          <div className="mt-6 hidden rounded-3xl border border-slate-200 bg-slate-50 p-4 lg:block">
            <p className="text-xs font-medium uppercase tracking-[0.12em] text-slate-400">
              Workspace
            </p>
            <p className="mt-2 truncate text-sm font-semibold">
              {workspace?.name || "Chưa sẵn sàng"}
            </p>
            <p className="mt-1 text-xs capitalize text-slate-500">
              {workspace?.role || "pending"}
            </p>
          </div>
        </aside>

        <main className="min-w-0 px-4 py-5 sm:px-6 lg:px-8 lg:py-7">
          <header className="mb-6 flex flex-col gap-4 rounded-[1.75rem] border border-white bg-white/80 p-4 surface-shadow sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-xs font-medium uppercase tracking-[0.14em] text-slate-400">
                Dashboard
              </p>
              <h1 className="mt-1 text-xl font-semibold tracking-tight sm:text-2xl">
                {workspace?.name || "Thiết lập workspace"}
              </h1>
            </div>
            <div className="flex items-center justify-between gap-3 sm:justify-end">
              <div className="flex min-w-0 items-center gap-3">
                <div className="grid size-10 shrink-0 place-items-center rounded-full bg-slate-900 text-sm font-semibold text-white">
                  {initials}
                </div>
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium">
                    {user.fullName || user.email || "Account"}
                  </p>
                  <p className="truncate text-xs text-slate-500">
                    {user.email || "Email unavailable"}
                  </p>
                </div>
              </div>
              <form action={signOut}>
                <button
                  className="grid size-10 place-items-center rounded-2xl border border-slate-200 bg-white text-slate-500 transition hover:border-slate-300 hover:text-slate-950 active:scale-[0.98]"
                  title="Đăng xuất"
                  type="submit"
                >
                  <SignOut className="size-5" weight="regular" />
                </button>
              </form>
            </div>
          </header>

          {children}
        </main>
      </div>
    </div>
  );
}
