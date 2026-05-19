import {
  CheckCircle,
  Key,
  PlugsConnected,
  WarningCircle,
} from "@phosphor-icons/react/dist/ssr";

const fields = [
  {
    label: "Page ID",
    placeholder: "1087437621114232",
    helper: "ID của Facebook Page cần gắn với workspace.",
  },
  {
    label: "Page Access Token",
    placeholder: "Dán token do khách hàng cung cấp",
    helper: "Token sẽ được mã hóa server-side ở bước lưu kết nối.",
  },
  {
    label: "App Secret",
    placeholder: "Dán App Secret",
    helper: "Dùng để xác thực chữ ký webhook từ Meta.",
  },
  {
    label: "Webhook Verify Token",
    placeholder: "Chuỗi verify token riêng của Page",
    helper: "Dùng khi cấu hình callback URL trong Meta dashboard.",
  },
];

export default function FacebookConnectionPage() {
  return (
    <div className="grid gap-6">
      <section className="rounded-[2rem] border border-white bg-white p-6 surface-shadow sm:p-8">
        <div className="grid gap-6 lg:grid-cols-[1fr_auto] lg:items-start">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-teal-700/15 bg-teal-50 px-3 py-1.5 text-sm font-medium text-teal-900">
              <PlugsConnected className="size-4" weight="regular" />
              Facebook channel
            </div>
            <h2 className="mt-4 text-3xl font-semibold tracking-tight text-slate-950">
              Cấu hình Page thủ công cho MVP.
            </h2>
            <p className="mt-3 max-w-[70ch] text-sm leading-6 text-slate-600">
              Giai đoạn đầu khách hàng cung cấp token và thông tin Page. Sau khi
              lưu, webhook sẽ dùng Page ID để tìm đúng workspace và connection.
            </p>
          </div>
          <div className="rounded-3xl border border-amber-200 bg-amber-50 p-4 text-sm leading-6 text-amber-900">
            <WarningCircle className="mb-3 size-5" weight="regular" />
            Form này là khung giao diện. Logic lưu encrypted token sẽ được nối
            ở bước tích hợp connection API.
          </div>
        </div>
      </section>

      <section className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
        <form className="rounded-[2rem] border border-slate-200 bg-white p-6 surface-shadow sm:p-8">
          <div className="grid gap-5">
            {fields.map((field) => (
              <label className="grid gap-2" key={field.label}>
                <span className="text-sm font-medium text-slate-800">
                  {field.label}
                </span>
                <input
                  className="h-12 rounded-2xl border border-slate-200 bg-white px-4 text-sm outline-none transition placeholder:text-slate-400 focus:border-teal-700 focus:ring-4 focus:ring-teal-700/10"
                  placeholder={field.placeholder}
                  type={field.label.includes("Token") || field.label.includes("Secret") ? "password" : "text"}
                />
                <span className="text-xs leading-5 text-slate-500">
                  {field.helper}
                </span>
              </label>
            ))}
          </div>
          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <button
              className="h-12 rounded-2xl bg-slate-950 px-5 text-sm font-semibold text-white transition active:scale-[0.98]"
              type="button"
            >
              Lưu cấu hình
            </button>
            <button
              className="h-12 rounded-2xl border border-slate-200 bg-white px-5 text-sm font-semibold text-slate-800 transition hover:bg-slate-50 active:scale-[0.98]"
              type="button"
            >
              Test connection
            </button>
          </div>
        </form>

        <aside className="grid gap-4">
          {[
            "Callback URL sẽ là endpoint webhook public của app.",
            "Verify Token phải khớp với giá trị nhập trong Meta dashboard.",
            "App Secret bật kiểm tra chữ ký X-Hub-Signature-256.",
          ].map((item) => (
            <div
              className="rounded-[1.5rem] border border-slate-200 bg-white p-5"
              key={item}
            >
              <CheckCircle className="mb-3 size-5 text-teal-700" weight="regular" />
              <p className="text-sm leading-6 text-slate-700">{item}</p>
            </div>
          ))}
          <div className="rounded-[1.5rem] border border-slate-200 bg-slate-950 p-5 text-white">
            <Key className="mb-4 size-6 text-slate-300" weight="regular" />
            <p className="text-sm font-semibold">Security default</p>
            <p className="mt-2 text-sm leading-6 text-slate-300">
              Raw secret không được render lại ở client sau khi lưu.
            </p>
          </div>
        </aside>
      </section>
    </div>
  );
}
