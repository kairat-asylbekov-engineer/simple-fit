"use client";

import clsx from "clsx";
import { FormEvent, useMemo, useState } from "react";

import { Card, DataTable, Modal, SectionTitle } from "@/components/ui/primitives";
import { ExportActions } from "@/components/shared/ExportActions";
import { useBranchScoped, useDemoStore } from "@/lib/demo-store";
import { formatDateTime } from "@/lib/date-utils";

const operationTypes = [
  { key: "receipt" as const, label: "Поступление" },
  { key: "sale" as const, label: "Продажа" },
  { key: "writeoff" as const, label: "Списание" },
  { key: "transfer" as const, label: "Перемещение" }
];

const operationLabel: Record<(typeof operationTypes)[number]["key"], string> = {
  receipt: "Поступление",
  sale: "Продажа",
  writeoff: "Списание",
  transfer: "Перемещение"
};

export default function WarehousePage() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [itemId, setItemId] = useState("");
  const [type, setType] = useState<"receipt" | "sale" | "writeoff" | "transfer">("receipt");
  const [quantity, setQuantity] = useState(1);
  const [reason, setReason] = useState("Операция склада");
  const [toBranchId, setToBranchId] = useState("");
  const [formError, setFormError] = useState("");

  const moveWarehouse = useDemoStore((state) => state.moveWarehouse);
  const session = useDemoStore((state) => state.session);
  const allItems = useDemoStore((state) => state.data.warehouseItems);
  const scoped = useBranchScoped((data, branchId, role) => ({
    items:
      role === "owner" || role === "finance"
        ? data.warehouseItems
        : data.warehouseItems.filter((item) => item.branchId === branchId),
    movements:
      role === "owner" || role === "finance"
        ? data.warehouseMovements
        : data.warehouseMovements.filter(
            (movement) =>
              movement.fromBranchId === branchId ||
              movement.toBranchId === branchId ||
              (!movement.fromBranchId && !movement.toBranchId)
          ),
    branches: data.branches,
    branchId
  }));

  const selected = useMemo(
    () => scoped.items.find((item) => item.id === itemId) ?? scoped.items[0],
    [itemId, scoped.items]
  );

  const resetForm = () => {
    setItemId("");
    setType("receipt");
    setQuantity(1);
    setReason("Операция склада");
    setToBranchId("");
    setFormError("");
  };

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!selected) {
      setFormError("Выберите товар.");
      return;
    }
    if (quantity <= 0) {
      setFormError("Укажите количество больше нуля.");
      return;
    }
    if (type === "transfer" && !toBranchId) {
      setFormError("Выберите филиал назначения.");
      return;
    }

    moveWarehouse({
      itemId: selected.id,
      type,
      quantity,
      reason,
      fromBranchId: type === "receipt" ? undefined : session.selectedBranchId,
      toBranchId: type === "transfer" ? toBranchId : session.selectedBranchId
    });

    resetForm();
    setIsModalOpen(false);
  };

  const recentMovements = scoped.movements.slice(0, 10);

  const exportTable = useMemo(() => {
    const today = new Date().toISOString().slice(0, 10);
    return {
      filename: `warehouse-${today}`,
      title: "Склад",
      headers: ["Товар", "SKU", "Филиал", "Остаток", "Цена продажи"],
      rows: scoped.items.map((item) => [
        item.name,
        item.sku,
        scoped.branches.find((branch) => branch.id === item.branchId)?.name ?? item.branchId,
        String(item.currentStock),
        `${item.salePrice} сом`
      ]),
      extraSheets: [
        {
          name: "Операции",
          headers: ["Дата", "Товар", "Тип", "Кол-во", "Причина"],
          rows: scoped.movements.map((movement) => {
            const item = allItems.find((entry) => entry.id === movement.itemId);
            return [
              formatDateTime(movement.createdAt),
              item?.name ?? movement.itemId,
              operationLabel[movement.type],
              String(movement.quantity),
              movement.reason
            ];
          })
        }
      ]
    };
  }, [scoped, allItems]);

  return (
    <div className="space-y-5">
      <SectionTitle
        title="Склад"
        subtitle="Базовый учет: поступление, продажа, списание, перемещение"
        action={
          <div className="flex items-center gap-2">
            <ExportActions table={exportTable} />
            <button
              type="button"
              onClick={() => {
                setFormError("");
                setIsModalOpen(true);
              }}
              className="h-10 shrink-0 rounded-xl bg-[#5164ff] px-4 text-sm font-medium text-white"
            >
              Новая операция
            </button>
          </div>
        }
      />

      <Card className="p-4">
        <DataTable
          headers={["Товар", "SKU", "Филиал", "Остаток", "Цена продажи"]}
          rows={scoped.items.map((item) => [
            item.name,
            item.sku,
            scoped.branches.find((branch) => branch.id === item.branchId)?.name ?? item.branchId,
            item.currentStock,
            `${item.salePrice} сом`
          ])}
        />
      </Card>

      <div>
        <p className="mb-3 text-sm font-medium text-[#273058]">Последние операции</p>
        <Card className="p-4">
          <DataTable
            headers={["Дата", "Товар", "Тип", "Кол-во", "Причина"]}
            rows={
              recentMovements.length > 0
                ? recentMovements.map((movement) => {
                    const item = allItems.find((entry) => entry.id === movement.itemId);
                    return [
                      formatDateTime(movement.createdAt),
                      item?.name ?? movement.itemId,
                      operationLabel[movement.type],
                      movement.quantity,
                      movement.reason
                    ];
                  })
                : [["—", "Нет операций", "—", "—", "—"]]
            }
          />
        </Card>
      </div>

      <Modal open={isModalOpen} onClose={() => setIsModalOpen(false)} title="Новая операция">
        <form onSubmit={submit} className="space-y-3">
          <label className="block text-sm text-[#5f698f]">
            Товар
            <select
              value={selected?.id ?? ""}
              onChange={(event) => setItemId(event.target.value)}
              className="mt-1 h-10 w-full rounded-xl border border-[#d9deff] bg-[#f8f9ff] px-3"
            >
              {scoped.items.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.name} — SKU {item.sku}
                </option>
              ))}
            </select>
          </label>

          <div>
            <p className="text-sm text-[#5f698f]">Тип операции</p>
            <div className="mt-2 grid grid-cols-2 gap-2">
              {operationTypes.map((entry) => (
                <button
                  key={entry.key}
                  type="button"
                  onClick={() => setType(entry.key)}
                  className={clsx(
                    "h-10 rounded-xl text-sm font-medium",
                    type === entry.key ? "bg-[#5165ff] text-white" : "bg-[#f4f6ff] text-[#68739a]"
                  )}
                >
                  {entry.label}
                </button>
              ))}
            </div>
          </div>

          <label className="block text-sm text-[#5f698f]">
            Количество
            <input
              type="number"
              min={1}
              value={quantity}
              onChange={(event) => setQuantity(Number(event.target.value))}
              className="mt-1 h-10 w-full rounded-xl border border-[#d9deff] bg-[#f8f9ff] px-3"
            />
          </label>

          <label className="block text-sm text-[#5f698f]">
            Причина
            <input
              value={reason}
              onChange={(event) => setReason(event.target.value)}
              className="mt-1 h-10 w-full rounded-xl border border-[#d9deff] bg-[#f8f9ff] px-3"
            />
          </label>

          {type === "transfer" ? (
            <label className="block text-sm text-[#5f698f]">
              Куда
              <select
                value={toBranchId}
                onChange={(event) => setToBranchId(event.target.value)}
                className="mt-1 h-10 w-full rounded-xl border border-[#d9deff] bg-[#f8f9ff] px-3"
              >
                <option value="">Выберите филиал</option>
                {scoped.branches
                  .filter((branch) => branch.id !== session.selectedBranchId)
                  .map((branch) => (
                    <option key={branch.id} value={branch.id}>
                      {branch.name}
                    </option>
                  ))}
              </select>
            </label>
          ) : null}

          {formError ? <p className="text-sm text-[#d64565]">{formError}</p> : null}

          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setIsModalOpen(false)}
              className="h-10 flex-1 rounded-xl border border-[#d9deff] bg-white text-sm font-medium text-[#4f597f]"
            >
              Отмена
            </button>
            <button type="submit" className="h-10 flex-1 rounded-xl bg-[#5165ff] text-sm font-medium text-white">
              Провести
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
