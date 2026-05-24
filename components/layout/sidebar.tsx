"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BarChart3,
  Building2,
  CreditCard,
  Dumbbell,
  LayoutDashboard,
  Lock,
  Package,
  Settings,
  ShoppingCart,
  Users,
  UserSquare2,
  Video,
  Wallet
} from "lucide-react";

const sections = [
  {
    title: "Операции",
    items: [
      { href: "/dashboard", label: "Дашборд", icon: LayoutDashboard },
      { href: "/clients", label: "Клиенты", icon: Users },
      { href: "/sales", label: "Продажи", icon: ShoppingCart },
      { href: "/payments", label: "Платежи", icon: CreditCard },
      { href: "/access", label: "Доступ", icon: Lock }
    ]
  },
  {
    title: "Управление",
    items: [
      { href: "/branches", label: "Филиалы", icon: Building2 },
      { href: "/employees", label: "Сотрудники", icon: UserSquare2 },
      { href: "/trainers", label: "Тренеры", icon: Dumbbell },
      { href: "/warehouse", label: "Склад", icon: Package }
    ]
  },
  {
    title: "Контент",
    items: [
      { href: "/catalog", label: "Каталог", icon: Wallet },
      { href: "/videos", label: "Видеотренировки", icon: Video },
      { href: "/equipment", label: "Тренажеры", icon: Dumbbell }
    ]
  },
  {
    title: "Аналитика и система",
    items: [
      { href: "/finance", label: "Финансы", icon: BarChart3 },
      { href: "/settings", label: "Настройки", icon: Settings }
    ]
  }
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="sticky top-0 h-screen w-[280px] border-r border-[#dfe4ff] bg-[#f6f7ff] p-5">
      <div className="mb-6 rounded-xl bg-white p-4 shadow-[0_6px_18px_rgba(56,72,140,0.08)]">
        <p className="text-xs uppercase tracking-[0.18em] text-[#7d86aa]">Simple Fit</p>
        <p className="text-lg font-semibold text-[#1a2243]">CRM Pilot</p>
      </div>
      <div className="space-y-5 overflow-y-auto pb-10">
        {sections.map((section) => (
          <div key={section.title}>
            <p className="mb-2 px-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#8a92b2]">
              {section.title}
            </p>
            <div className="space-y-1">
              {section.items.map((item) => {
                const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
                const Icon = item.icon;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition ${
                      active
                        ? "bg-[#e9edff] text-[#3c4fe0]"
                        : "text-[#4d567d] hover:bg-white hover:text-[#2b3358]"
                    }`}
                  >
                    <Icon size={16} />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </aside>
  );
}
