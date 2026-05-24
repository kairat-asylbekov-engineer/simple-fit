"use client";

import { useMemo } from "react";

import { ExportActions } from "@/components/shared/ExportActions";
import { Badge, Card, DataTable, SectionTitle } from "@/components/ui/primitives";
import { formatClientType, useBranchScoped } from "@/lib/demo-store";
import { formatMoney } from "@/lib/money";

export default function CatalogPage() {
  const items = useBranchScoped((data, branchId, role) =>
    role === "owner" || role === "finance"
      ? data.catalogItems
      : data.catalogItems.filter((item) => item.branchIds.includes(branchId))
  );

  const exportTable = useMemo(() => {
    const today = new Date().toISOString().slice(0, 10);
    return {
      filename: `catalog-${today}`,
      title: "Каталог",
      headers: ["Название", "Тип", "Цена", "Рекуррент", "Статус"],
      rows: items.map((item) => [
        item.name,
        formatClientType(item.type),
        formatMoney(item.price),
        item.isRecurringAvailable ? "Доступен" : "—",
        item.status
      ])
    };
  }, [items]);

  return (
    <div className="space-y-5">
      <SectionTitle
        title="Каталог"
        subtitle="Абонементы, услуги, товары и аренда шкафчиков"
        action={<ExportActions table={exportTable} />}
      />
      <Card className="p-4">
        <DataTable
          headers={["Название", "Тип", "Цена", "Рекуррент", "Статус"]}
          rowHrefs={items.map((item) => `/catalog/${item.id}`)}
          rows={items.map((item) => [
            item.name,
            formatClientType(item.type),
            formatMoney(item.price),
            item.isRecurringAvailable ? <Badge key={`${item.id}-r`} tone="primary">Доступен</Badge> : "—",
            <Badge key={`${item.id}-s`} tone={item.status === "active" ? "success" : "warning"}>
              {item.status}
            </Badge>
          ])}
        />
      </Card>
    </div>
  );
}
