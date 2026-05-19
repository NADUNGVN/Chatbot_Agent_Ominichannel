"use client";

import {
  ChartLineUp,
  Database,
  GearSix,
  PlugsConnected,
} from "@phosphor-icons/react";
import Link from "next/link";
import { usePathname } from "next/navigation";

const navItems = [
  {
    href: "/app",
    label: "Tổng quan",
    icon: ChartLineUp,
  },
  {
    href: "/app/channels/facebook",
    label: "Facebook",
    icon: PlugsConnected,
  },
  {
    href: "/app/data/google-sheets",
    label: "Google Sheet",
    icon: Database,
  },
  {
    href: "/app/settings",
    label: "Cài đặt",
    icon: GearSix,
  },
];

export function AppNav() {
  const pathname = usePathname();

  return (
    <nav className="grid gap-1">
      {navItems.map((item) => {
        const isActive =
          item.href === "/app"
            ? pathname === "/app"
            : pathname.startsWith(item.href);
        const Icon = item.icon;

        return (
          <Link
            className={`flex items-center gap-3 rounded-2xl px-3 py-2.5 text-sm font-medium transition active:scale-[0.99] ${
              isActive
                ? "bg-slate-950 text-white shadow-sm"
                : "text-slate-600 hover:bg-slate-100 hover:text-slate-950"
            }`}
            href={item.href}
            key={item.href}
          >
            <Icon className="size-5" weight={isActive ? "fill" : "regular"} />
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
