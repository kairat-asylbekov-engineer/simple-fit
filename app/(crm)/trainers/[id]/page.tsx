"use client";

import clsx from "clsx";
import {
  Briefcase,
  CalendarDays,
  Clock3,
  Mail,
  MapPin,
  Percent,
  ShieldCheck,
  Wallet
} from "lucide-react";
import Link from "next/link";
import { ReactNode, use } from "react";

import { TrainerWeeklyCalendar } from "@/components/trainers/TrainerWeeklyCalendar";
import { Badge, Card, DataTable, SectionTitle } from "@/components/ui/primitives";
import { formatDate } from "@/lib/date-utils";
import { useDemoStore } from "@/lib/demo-store";
import { formatMoney } from "@/lib/money";
import {
  findTrainerProfile,
  getTrainerCommissionTotal,
  getTrainerCompanyMargin,
  getTrainerPersonalSales
} from "@/lib/trainer-utils";
import { User } from "@/types/crm";

const statusLabel = (status: "active" | "inactive") => (status === "active" ? "Активен" : "Неактивен");

function ConditionTile({
  icon,
  label,
  value,
  className
}: {
  icon: ReactNode;
  label: string;
  value: ReactNode;
  className?: string;
}) {
  return (
    <div className={clsx("rounded-xl border border-[#e8ecff] bg-[#f8f9ff] px-3.5 py-3", className)}>
      <div className="mb-2 flex items-center gap-2 text-[#8490b8]">
        {icon}
        <span className="text-xs font-medium uppercase tracking-wide">{label}</span>
      </div>
      <div className="text-sm font-medium text-[#1d2546]">{value}</div>
    </div>
  );
}

function TrainerConditions({
  trainer,
  branchName,
  specialization,
  baseSalary,
  commissionPercent
}: {
  trainer: User;
  branchName: string;
  specialization: string;
  baseSalary: number;
  commissionPercent: number;
}) {
  return (
    <Card className="overflow-hidden p-0">
      <div className="border-b border-[#edf0ff] bg-gradient-to-r from-[#f7f8ff] via-[#f2f4ff] to-[#eef1ff] px-5 py-5">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-medium uppercase tracking-wide text-[#8490b8]">Условия работы</p>
            <p className="mt-2 text-[28px] font-semibold leading-none tracking-[-0.02em] text-[#1d2546]">
              {formatMoney(baseSalary)}
            </p>
            <p className="mt-1.5 text-sm text-[#8490b8]">оклад в месяц</p>
          </div>
          <Badge tone="primary">{specialization}</Badge>
        </div>
      </div>

      <div className="grid gap-3 p-4 sm:grid-cols-2">
        <ConditionTile icon={<MapPin className="h-3.5 w-3.5" />} label="Филиал" value={branchName} />
        <ConditionTile icon={<Mail className="h-3.5 w-3.5" />} label="E-mail" value={trainer.email} />
        <ConditionTile
          icon={<Briefcase className="h-3.5 w-3.5" />}
          label="Специализация"
          value={specialization}
        />
        <ConditionTile icon={<Wallet className="h-3.5 w-3.5" />} label="Оклад" value={formatMoney(baseSalary)} />
        <ConditionTile
          icon={<Percent className="h-3.5 w-3.5" />}
          label="Комиссия"
          value={`${commissionPercent}%`}
        />
        <ConditionTile
          icon={<ShieldCheck className="h-3.5 w-3.5" />}
          label="Статус"
          value={
            <Badge tone={trainer.status === "active" ? "success" : "warning"}>{statusLabel(trainer.status)}</Badge>
          }
        />
      </div>
    </Card>
  );
}

export default function TrainerDetailsPage({ params }: { params: Promise<{ id: string | string[] }> }) {
  const { id } = use(params);
  const data = useDemoStore((state) => state.data);

  const trainerId = Array.isArray(id) ? id[0] : id;
  const trainer = data.users.find((user) => user.id === trainerId && user.role === "trainer");
  const profile = trainer ? findTrainerProfile(data, trainer.id) : undefined;

  if (!trainer) {
    return <div className="p-6 text-sm text-[#5f698f]">Тренер не найден</div>;
  }

  const branchName = data.branches.find((branch) => branch.id === trainer.branchIds[0])?.name ?? "—";
  const specialization = profile?.specialization ?? "—";
  const baseSalary = profile?.baseSalary ?? 0;
  const commissionPercent = profile?.commissionPercent ?? 0;

  const personalSales = getTrainerPersonalSales(data, trainer.id);
  const commissionTotal = profile ? getTrainerCommissionTotal(personalSales, profile.commissionPercent) : 0;
  const companyMargin = profile
    ? getTrainerCompanyMargin(personalSales, profile)
    : personalSales.reduce((sum, sale) => sum + sale.total, 0);

  const students = (profile?.studentClientIds ?? [])
    .map((clientId) => data.clients.find((client) => client.id === clientId))
    .filter(Boolean);

  const scheduleSlots = (data.trainerSchedule ?? []).filter((slot) => slot.trainerUserId === trainer.id);

  const getClientName = (clientId: string) => data.clients.find((client) => client.id === clientId)?.fullName;

  const studentRows = students.map((client) => [
    client!.fullName,
    client!.phone,
    `${client!.tags.join(", ") || "—"} / ${client!.category.toUpperCase()}`
  ]);

  const salesRows = personalSales.map((sale) => {
    const clientName = data.clients.find((client) => client.id === sale.clientId)?.fullName ?? "—";
    const commission = (sale.total * commissionPercent) / 100;

    return [formatDate(sale.createdAt), clientName, formatMoney(sale.total), formatMoney(commission)];
  });

  return (
    <div className="space-y-5">
      <Link href="/trainers" className="inline-block text-sm text-[#4758f0] hover:text-[#3346d8]">
        ← К тренерам
      </Link>

      <SectionTitle title={trainer.name} subtitle={`${branchName} · ${specialization}`} />

      <div className="grid gap-4 md:grid-cols-3">
        <Card className="p-4">
          <p className="label">Оклад</p>
          <p className="value">{formatMoney(baseSalary)}</p>
        </Card>
        <Card className="p-4">
          <p className="label">Комиссия</p>
          <p className="value">{commissionPercent}%</p>
        </Card>
        <Card className="p-4">
          <p className="label">Маржа компании</p>
          <p className="value">{formatMoney(companyMargin)}</p>
          <p className="mt-1 text-xs text-[#8490b8]">выручка − комиссия − оклад</p>
        </Card>
      </div>

      <div className="grid gap-4 xl:grid-cols-2">
        <TrainerConditions
          trainer={trainer}
          branchName={branchName}
          specialization={specialization}
          baseSalary={baseSalary}
          commissionPercent={commissionPercent}
        />

        <Card className="p-4">
          <p className="mb-4 text-base font-medium text-[#1d2546]">Ученики</p>
          <DataTable
            headers={["Клиент", "Телефон", "Теги / категория"]}
            rowHrefs={students.map((client) => `/clients/${client!.id}`)}
            rows={studentRows.length > 0 ? studentRows : [["—", "Нет учеников", "—"]]}
          />
        </Card>
      </div>

      <Card className="p-4">
        <div className="mb-4 flex items-center gap-2">
          <CalendarDays className="h-4 w-4 text-[#8490b8]" />
          <p className="text-base font-medium text-[#1d2546]">Расписание</p>
        </div>
        <TrainerWeeklyCalendar slots={scheduleSlots} getClientName={getClientName} />
      </Card>

      <Card className="p-4">
        <div className="mb-4 flex items-center gap-2">
          <Clock3 className="h-4 w-4 text-[#8490b8]" />
          <p className="text-base font-medium text-[#1d2546]">Персональные продажи</p>
        </div>
        <DataTable
          headers={["Дата", "Клиент", "Сумма", "Комиссия"]}
          rows={salesRows.length > 0 ? salesRows : [["—", "Нет персональных продаж", "—", "—"]]}
        />
      </Card>
    </div>
  );
}
