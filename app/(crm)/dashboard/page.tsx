"use client";

import { Card, DataTable, SectionTitle, Badge } from "@/components/ui/primitives";
import { RevenueBarChart, VisitsLineChart } from "@/components/shared/charts";
import { formatDate } from "@/lib/date-utils";
import { formatMoney } from "@/lib/money";
import { useBranchScoped } from "@/lib/demo-store";
import { UserRole } from "@/types/crm";

const TOP_DIRECTIONS = [
  { name: "Функциональный тренинг", value: 38 },
  { name: "Силовой зал", value: 31 },
  { name: "Групповые", value: 21 }
];

const ROLE_LABELS: Record<UserRole, string> = {
  owner: "Владелец",
  branchManager: "Менеджер",
  reception: "Рекепшн",
  trainer: "Тренер",
  finance: "Финансы"
};

function getInitials(name: string) {
  return name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

export default function DashboardPage() {
  const scoped = useBranchScoped((data, branchId, role) => {
    const visibleSales =
      role === "owner" || role === "finance"
        ? data.sales
        : data.sales.filter((sale) => sale.branchId === branchId);
    const visibleClients =
      role === "owner" || role === "finance"
        ? data.clients
        : data.clients.filter((client) => client.primaryBranchId === branchId);
    const recurringIssues = data.recurringSubscriptions.filter((sub) => sub.status === "failed");

    return {
      sales: visibleSales,
      clients: visibleClients,
      recurringIssues,
      users: data.users,
      branches: data.branches
    };
  });

  const totalRevenue = scoped.sales.reduce((sum, sale) => sum + sale.total, 0);
  const activeClients = scoped.clients.length;

  return (
    <div className="space-y-6">
      <SectionTitle
        title="Дашборд сети"
        subtitle="Операционный срез по выручке, клиентам, рекурренту и посещаемости"
      />

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <Card className="p-4">
          <p className="label">Выручка</p>
          <p className="value">{formatMoney(totalRevenue)}</p>
        </Card>
        <Card className="p-4">
          <p className="label">Активные клиенты</p>
          <p className="value">{activeClients}</p>
        </Card>
        <Card className="p-4">
          <p className="label">Продажи за период</p>
          <p className="value">{scoped.sales.length}</p>
        </Card>
        <Card className="p-4">
          <p className="label">Ошибки рекуррента</p>
          <p className="value">{scoped.recurringIssues.length}</p>
        </Card>
      </div>

      <div className="grid gap-4 xl:grid-cols-[1.25fr_1fr]">
        <Card className="p-4">
          <p className="mb-3 text-base font-medium">Посещения по дням</p>
          <VisitsLineChart />
        </Card>
        <Card className="p-4">
          <p className="mb-3 text-base font-medium">Выручка по филиалам</p>
          <RevenueBarChart />
        </Card>
      </div>

      <div className="grid gap-4 xl:grid-cols-[1.45fr_0.75fr]">
        <Card className="p-4">
          <p className="mb-3 text-base font-medium">Ошибки рекуррентных платежей</p>
          <DataTable
            headers={["Клиент", "Следующее списание", "Статус", "Сумма", "Действие"]}
            rows={scoped.recurringIssues.map((issue) => {
              const client = scoped.clients.find((entry) => entry.id === issue.clientId);
              return [
                client?.fullName ?? "—",
                formatDate(issue.nextChargeDate),
                <Badge key="status" tone="danger">
                  Ошибка
                </Badge>,
                formatMoney(issue.amount),
                <button
                  key="action"
                  className="rounded-lg bg-[#eef1ff] px-2 py-1 text-xs font-medium text-[#4256e9]"
                >
                  Проверить
                </button>
              ];
            })}
          />
        </Card>
        <Card className="space-y-5 p-4">
          <div>
            <p className="text-base font-medium">Топ направления</p>
            <div className="mt-3 space-y-3">
              {TOP_DIRECTIONS.map((direction) => (
                <div key={direction.name}>
                  <div className="mb-1.5 flex items-center justify-between gap-3 text-sm">
                    <span className="font-medium text-[#1d2546]">{direction.name}</span>
                    <span className="shrink-0 text-[#647098]">{direction.value}%</span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-[#edf0ff]">
                    <div
                      className="h-full rounded-full bg-[#5164ff] transition-[width] duration-300"
                      style={{ width: `${direction.value}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div>
            <p className="text-base font-medium">Топ сотрудники</p>
            <div className="mt-3 space-y-2">
              {scoped.users.slice(0, 3).map((user) => {
                const branch = scoped.branches.find((item) => user.branchIds.includes(item.id));
                return (
                  <div
                    key={user.id}
                    className="flex items-center gap-3 rounded-xl border border-[#e3e8ff] bg-[#f9faff] p-3"
                  >
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#eef0ff] text-sm font-semibold text-[#4758f0]">
                      {getInitials(user.name)}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-medium text-[#1d2546]">{user.name}</p>
                      <p className="truncate text-xs text-[#647098]">
                        {ROLE_LABELS[user.role]}
                        {branch ? ` · ${branch.name.replace("Simple Fit ", "")}` : ""}
                      </p>
                    </div>
                    <Badge tone={user.status === "active" ? "success" : "warning"}>
                      {user.status === "active" ? "Активен" : "Неактивен"}
                    </Badge>
                  </div>
                );
              })}
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}
