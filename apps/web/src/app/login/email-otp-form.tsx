"use client";

import { EnvelopeSimple } from "@phosphor-icons/react";
import { useActionState } from "react";

import {
  type EmailOtpState,
  signInWithEmailOtp,
} from "@/app/login/actions";

const initialState: EmailOtpState = {
  status: "idle",
  message: "",
};

export function EmailOtpForm() {
  const [state, formAction, pending] = useActionState(
    signInWithEmailOtp,
    initialState
  );

  return (
    <form action={formAction} className="grid gap-3">
      <label className="grid gap-2">
        <span className="text-sm font-medium text-slate-800">Email</span>
        <span className="relative">
          <EnvelopeSimple
            aria-hidden="true"
            className="absolute left-3 top-1/2 size-5 -translate-y-1/2 text-slate-400"
            weight="regular"
          />
          <input
            className="h-12 w-full rounded-2xl border border-slate-200 bg-white pl-10 pr-4 text-sm outline-none transition focus:border-teal-700 focus:ring-4 focus:ring-teal-700/10"
            name="email"
            placeholder="you@company.com"
            type="email"
            required
          />
        </span>
      </label>
      <button
        className="h-12 rounded-2xl bg-slate-950 px-5 text-sm font-semibold text-white transition active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60"
        disabled={pending}
        type="submit"
      >
        {pending ? "Đang gửi liên kết" : "Gửi liên kết đăng nhập"}
      </button>
      {state.message ? (
        <p
          className={`rounded-2xl border px-4 py-3 text-sm ${
            state.status === "success"
              ? "border-teal-200 bg-teal-50 text-teal-900"
              : "border-rose-200 bg-rose-50 text-rose-900"
          }`}
        >
          {state.message}
        </p>
      ) : null}
    </form>
  );
}
