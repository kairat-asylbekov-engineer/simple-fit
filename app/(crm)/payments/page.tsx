"use client";

import { useMemo } from "react";

import { ExportActions } from "@/components/shared/ExportActions";
import { Badge, Card, DataTable, SectionTitle } from "@/components/ui/primitives";
import { useBranchScoped } from "@/lib/demo-store";
import { formatDateTime } from "@/lib/date-utils";
import { formatMoney } from "@/lib/money";

export default function PaymentsPage() {
  const scoped = useBranchScoped((data, branchId, role) => {
    const salesIds =
      role === "owner" || role === "finance"
        ? data.sales.map((sale) => sale.id)
        : data.sales.filter((sale) => sale.branchId === branchId).map((sale) => sale.id);

    return {
      payments: data.payments.filter((payment) => salesIds.includes(payment.saleId)),
      clients: data.clients
    };
  });

  const exportTable = useMemo(() => {
    const today = new Date().toISOString().slice(0, 10);
    return {
      filename: `payments-${today}`,
      title: "Платежи",
      headers: ["Дата", "Клиент", "Сумма", "Метод", "Статус"],
      rows: scoped.payments.map((payment) => {
        const client = scoped.clients.find((entry) => entry.id === payment.clientId);
        return [
          formatDateTime(payment.createdAt),
          client?.fullName ?? payment.clientId,
          formatMoney(payment.amount),
          payment.method,
          payment.status
        ];
      })
    };
  }, [scoped]);

  return (
    <div className="space-y-5">
      <SectionTitle
        title="Платежи"
        subtitle="Транзакции и статусы оплат"
        action={<ExportActions table={exportTable} />}
      />
      <Card className="p-4">
        <DataTable
          headers={["Дата", "Клиент", "Сумма", "Метод", "Статус"]}
          rows={scoped.payments.map((payment) => {
            const client = scoped.clients.find((entry) => entry.id === payment.clientId);
            return [
              formatDateTime(payment.createdAt),
              client?.fullName ?? payment.clientId,
              formatMoney(payment.amount),
              payment.method,
              <Badge key={payment.id} tone={payment.status === "success" ? "success" : "danger"}>
                {payment.status}
              </Badge>
            ];
          })}
        />
      </Card>
    </div>
  );
}
