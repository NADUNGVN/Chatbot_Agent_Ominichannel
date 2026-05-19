import { GearSix, ShieldCheck, UsersThree } from "@phosphor-icons/react/dist/ssr";

export default function SettingsPage() {
  return (
    <div className="grid gap-6">
      <section className="rounded-[2rem] border border-white bg-white p-6 surface-shadow sm:p-8">
        <div className="inline-flex items-center gap-2 rounded-full border border-teal-700/15 bg-teal-50 px-3 py-1.5 text-sm font-medium text-teal-900">
          <GearSix className="size-4" weight="regular" />
          Workspace settings
        </div>
        <h2 className="mt-4 text-3xl font-semibold tracking-tight text-slate-950">
          Cấu hình nền cho tài khoản khách hàng.
        </h2>
        <p className="mt-3 max-w-[70ch] text-sm leading-6 text-slate-600">
          Màn hình này giữ các trạng thái cốt lõi trước khi thêm quản lý thành
          viên, billing và audit log.
        </p>
      </section>

      <section className="grid gap-4 md:grid-cols-2">
        <article className="rounded-[2rem] border border-slate-200 bg-white p-6 surface-shadow">
          <UsersThree className="size-8 text-slate-700" weight="regular" />
          <h3 className="mt-4 text-xl font-semibold tracking-tight">
            Members
          </h3>
          <p className="mt-2 text-sm leading-6 text-slate-600">
            Workspace model đã sẵn sàng cho nhiều thành viên. UI mời người dùng
            sẽ được thêm sau MVP auth.
          </p>
        </article>

        <article className="rounded-[2rem] border border-slate-200 bg-white p-6 surface-shadow">
          <ShieldCheck className="size-8 text-teal-700" weight="regular" />
          <h3 className="mt-4 text-xl font-semibold tracking-tight">
            Secret storage
          </h3>
          <p className="mt-2 text-sm leading-6 text-slate-600">
            Facebook và Google tokens sẽ được mã hóa bằng
            `APP_SECRET_ENCRYPTION_KEY`, sau đó lưu trong bảng theo workspace.
          </p>
        </article>
      </section>
    </div>
  );
}
