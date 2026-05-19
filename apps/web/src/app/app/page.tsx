import {
  ArrowRight,
  Database,
  PlugsConnected,
  Robot,
  ShieldCheck,
} from "@phosphor-icons/react/dist/ssr";
import Link from "next/link";

import { StatusCard } from "@/components/ui";

const buildSteps = [
  {
    title: "Kết nối Facebook Page",
    description:
      "Nhập Page ID, Page Access Token, App Secret và Verify Token để chuẩn bị webhook.",
    href: "/app/channels/facebook",
    icon: PlugsConnected,
  },
  {
    title: "Kết nối Google Sheet",
    description:
      "Chuẩn bị OAuth Sheets và đồng bộ dữ liệu kho theo template cố định.",
    href: "/app/data/google-sheets",
    icon: Database,
  },
  {
    title: "Gắn core chatbot",
    description:
      "Contract backend đã tách riêng để nhận engine xử lý tin nhắn ở bước sau.",
    href: "/app/settings",
    icon: Robot,
  },
];

export default function DashboardPage() {
  return (
    <div className="grid gap-6">
      <section className="rounded-[2rem] border border-white bg-white p-6 surface-shadow sm:p-8">
        <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr] lg:items-end">
          <div>
            <p className="text-sm font-medium uppercase tracking-[0.14em] text-teal-700">
              SaaS foundation
            </p>
            <h2 className="mt-3 max-w-3xl text-3xl font-semibold leading-tight tracking-tight text-slate-950 md:text-5xl">
              Nền tảng quản trị chatbot bán hàng đã sẵn sàng mở rộng.
            </h2>
            <p className="mt-5 max-w-[68ch] text-base leading-7 text-slate-600">
              Giai đoạn đầu tập trung vào tài khoản khách hàng, workspace,
              kết nối kênh và dữ liệu kho. Core chatbot sẽ được gắn vào sau
              thông qua contract riêng.
            </p>
          </div>
          <div className="rounded-[1.75rem] border border-teal-100 bg-teal-50 p-5 text-teal-950">
            <ShieldCheck className="size-8" weight="regular" />
            <p className="mt-4 text-sm font-semibold">
              Token nền tảng sẽ được lưu server-side và mã hóa trước khi ghi
              database.
            </p>
          </div>
        </div>
      </section>

      <section className="grid gap-4 md:grid-cols-3">
        <StatusCard
          detail="Google login và Email OTP qua Supabase Auth."
          label="Auth"
          value="Ready"
        />
        <StatusCard
          detail="Mỗi khách hàng được tách theo workspace doanh nghiệp."
          label="Workspace"
          value="Bootstrap"
        />
        <StatusCard
          detail="Web app responsive trước, mobile native thêm sau."
          label="Device"
          value="Web first"
        />
      </section>

      <section className="grid gap-4 lg:grid-cols-[0.9fr_1.1fr]">
        <div className="rounded-[2rem] border border-slate-200 bg-white p-6 surface-shadow">
          <p className="text-xs font-medium uppercase tracking-[0.14em] text-slate-400">
            Next actions
          </p>
          <h3 className="mt-2 text-2xl font-semibold tracking-tight">
            Các bước cấu hình đầu tiên
          </h3>
          <p className="mt-3 text-sm leading-6 text-slate-600">
            Các màn hình dưới đây là khung vận hành để tiếp tục nối Facebook,
            Google Sheet và core chatbot.
          </p>
        </div>
        <div className="grid gap-3">
          {buildSteps.map((step) => {
            const Icon = step.icon;
            return (
              <Link
                className="group grid gap-3 rounded-[1.5rem] border border-slate-200 bg-white p-5 transition hover:border-slate-300 hover:shadow-[0_18px_40px_-30px_rgba(15,23,42,0.5)] active:scale-[0.99] sm:grid-cols-[auto_1fr_auto] sm:items-center"
                href={step.href}
                key={step.href}
              >
                <div className="grid size-11 place-items-center rounded-2xl bg-slate-100 text-slate-700">
                  <Icon className="size-5" weight="regular" />
                </div>
                <div>
                  <p className="font-semibold text-slate-950">{step.title}</p>
                  <p className="mt-1 text-sm leading-6 text-slate-600">
                    {step.description}
                  </p>
                </div>
                <ArrowRight
                  className="size-5 text-slate-400 transition group-hover:translate-x-1 group-hover:text-slate-900"
                  weight="bold"
                />
              </Link>
            );
          })}
        </div>
      </section>
    </div>
  );
}
