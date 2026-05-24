"use client";

import { useMemo } from "react";

import { ExportActions } from "@/components/shared/ExportActions";
import { Card, DataTable, SectionTitle } from "@/components/ui/primitives";
import { useBranchScoped } from "@/lib/demo-store";
import { formatDateTime } from "@/lib/date-utils";
import { formatMoney } from "@/lib/money";

export default function SalesPage() {
  const scoped = useBranchScoped((data, branchId, role) => {
    const sales =
      role === "owner" || role === "finance"
        ? data.sales
        : data.sales.filter((sale) => sale.branchId === branchId);
    return { sales, clients: data.clients, catalogItems: data.catalogItems };
  });

  const exportTable = useMemo(() => {
    const today = new Date().toISOString().slice(0, 10);
    return {
      filename: `sales-${today}`,
      title: "Продажи",
      headers: ["Дата", "Клиент", "Состав", "Сумма", "Оплата"],
      rows: scoped.sales.map((sale) => {
        const client = scoped.clients.find((entry) => entry.id === sale.clientId);
        const composition = sale.items
          .map(
            (line) =>
              scoped.catalogItems.find((item) => item.id === line.catalogItemId)?.name ?? line.catalogItemId
          )
          .join(", ");
        return [
          formatDateTime(sale.createdAt),
          client?.fullName ?? sale.clientId,
          composition,
          formatMoney(sale.total),
          sale.paymentMethod
        ];
      })
    };
  }, [scoped]);

  return (
    <div className="space-y-5">
      <SectionTitle
        title="Продажи"
        subtitle="Операционные продажи из карточек клиентов"
        action={<ExportActions table={exportTable} />}
      />
      <Card className="p-4">
        <DataTable
          headers={["Дата", "Клиент", "Состав", "Сумма", "Оплата"]}
          rowHrefs={scoped.sales.map((sale) => `/clients/${sale.clientId}`)}
          rows={scoped.sales.map((sale) => {
            const client = scoped.clients.find((entry) => entry.id === sale.clientId);
            const composition = sale.items
              .map((line) => scoped.catalogItems.find((item) => item.id === line.catalogItemId)?.name ?? line.catalogItemId)
              .join(", ");
            return [
              formatDateTime(sale.createdAt),
              <span key={`${sale.id}-client`} className="font-semibold text-[#1d2546]">
                {client?.fullName ?? sale.clientId}
              </span>,
              composition,
              formatMoney(sale.total),
              sale.paymentMethod
            ];
          })}
        />
      </Card>
    </div>
  );
}
