import {
  ArrowClockwise,
  Database,
  GoogleLogo,
  Table,
} from "@phosphor-icons/react/dist/ssr";

import {
  INVENTORY_TEMPLATE_COLUMNS,
  INVENTORY_TEMPLATE_VERSION,
} from "@/lib/inventory/template";

export default function GoogleSheetsPage() {
  return (
    <div className="grid gap-6">
      <section className="rounded-[2rem] border border-white bg-white p-6 surface-shadow sm:p-8">
        <div className="grid gap-6 lg:grid-cols-[1.05fr_0.95fr] lg:items-end">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-teal-700/15 bg-teal-50 px-3 py-1.5 text-sm font-medium text-teal-900">
              <GoogleLogo className="size-4" weight="regular" />
              Google Sheets OAuth
            </div>
            <h2 className="mt-4 text-3xl font-semibold tracking-tight text-slate-950">
              Đồng bộ kho theo template cố định.
            </h2>
            <p className="mt-3 max-w-[70ch] text-sm leading-6 text-slate-600">
              MVP yêu cầu khách hàng dùng đúng bộ cột chuẩn để giảm rủi ro
              parsing. Google OAuth và sync job sẽ được nối sau nền auth.
            </p>
          </div>
          <div className="rounded-[1.75rem] border border-slate-200 bg-slate-50 p-5">
            <p className="text-xs font-medium uppercase tracking-[0.12em] text-slate-400">
              Template
            </p>
            <p className="mt-2 font-mono text-sm text-slate-900">
              {INVENTORY_TEMPLATE_VERSION}
            </p>
          </div>
        </div>
      </section>

      <section className="grid gap-6 lg:grid-cols-[0.85fr_1.15fr]">
        <aside className="rounded-[2rem] border border-slate-200 bg-white p-6 surface-shadow">
          <Database className="size-8 text-teal-700" weight="regular" />
          <h3 className="mt-4 text-xl font-semibold tracking-tight">
            Kết nối nguồn dữ liệu
          </h3>
          <p className="mt-2 text-sm leading-6 text-slate-600">
            Khi bật OAuth, khách hàng sẽ cấp quyền đọc Google Sheet. Token lưu
            encrypted và sync theo workspace.
          </p>
          <div className="mt-6 grid gap-3">
            <button
              className="h-12 rounded-2xl bg-slate-950 px-5 text-sm font-semibold text-white transition active:scale-[0.98]"
              type="button"
            >
              Connect Google
            </button>
            <button
              className="flex h-12 items-center justify-center gap-2 rounded-2xl border border-slate-200 bg-white px-5 text-sm font-semibold text-slate-800 transition hover:bg-slate-50 active:scale-[0.98]"
              type="button"
            >
              <ArrowClockwise className="size-4" weight="bold" />
              Sync preview
            </button>
          </div>
        </aside>

        <div className="rounded-[2rem] border border-slate-200 bg-white p-6 surface-shadow">
          <div className="mb-5 flex items-center gap-3">
            <div className="grid size-11 place-items-center rounded-2xl bg-slate-100 text-slate-700">
              <Table className="size-5" weight="regular" />
            </div>
            <div>
              <h3 className="font-semibold tracking-tight">
                Cột bắt buộc trong Sheet
              </h3>
              <p className="text-sm text-slate-500">
                Hàng đầu tiên phải dùng đúng tên cột dưới đây.
              </p>
            </div>
          </div>
          <div className="overflow-hidden rounded-2xl border border-slate-200">
            <table className="w-full border-collapse text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase tracking-[0.12em] text-slate-400">
                <tr>
                  <th className="px-4 py-3 font-medium">Column</th>
                  <th className="px-4 py-3 font-medium">Purpose</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {INVENTORY_TEMPLATE_COLUMNS.map((column) => (
                  <tr key={column}>
                    <td className="px-4 py-3 font-mono text-slate-950">
                      {column}
                    </td>
                    <td className="px-4 py-3 text-slate-600">
                      Dữ liệu `{column}` cho kho sản phẩm.
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>
    </div>
  );
}
