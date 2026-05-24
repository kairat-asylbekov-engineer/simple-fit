"use client";

import { Badge, Card, DataTable, SectionTitle } from "@/components/ui/primitives";
import { useBranchScoped } from "@/lib/demo-store";
import { formatMoney } from "@/lib/money";

export default function FinancePage() {
  const scoped = useBranchScoped((data, branchId, role) => {
    const sales =
      role === "owner" || role === "finance"
        ? data.sales
        : data.sales.filter((sale) => sale.branchId === branchId);
    const recurring = data.recurringSubscriptions;

    return {
      sales,
      recurring,
      clients: data.clients,
      catalog: data.catalogItems
    };
  });

  const totalRevenue = scoped.sales.reduce((sum, sale) => sum + sale.total, 0);
  const membershipRevenue = scoped.sales
    .flatMap((sale) => sale.items)
    .reduce((sum, item) => sum + item.total, 0);
  const recurringErrors = scoped.recurring.filter((item) => item.status === "failed").length;

  return (
    <div className="space-y-5">
      <SectionTitle title="Финансы" subtitle="Выручка, подписки и ошибки рекуррента" />
      <div className="grid gap-4 md:grid-cols-3">
        <Card className="p-4">
          <p className="label">Выручка по периоду</p>
          <p className="value">{formatMoney(totalRevenue)}</p>
        </Card>
        <Card className="p-4">
          <p className="label">Продажи по категориям</p>
          <p className="value">{formatMoney(membershipRevenue)}</p>
        </Card>
        <Card className="p-4">
          <p className="label">Ошибки рекуррента</p>
          <p className="value">{recurringErrors}</p>
        </Card>
      </div>

      <Card className="p-4">
        <DataTable
          headers={["Клиент", "Сумма", "Следующее списание", "Статус", "Долг"]}
          rows={scoped.recurring.map((item) => {
            const client = scoped.clients.find((entry) => entry.id === item.clientId);
            return [
              client?.fullName ?? item.clientId,
              formatMoney(item.amount),
              item.nextChargeDate,
              <Badge key={item.id} tone={item.status === "failed" ? "danger" : "success"}>
                {item.status}
              </Badge>,
              formatMoney(client?.debt ?? 0)
            ];
          })}
        />
      </Card>
    </div>
  );
}
