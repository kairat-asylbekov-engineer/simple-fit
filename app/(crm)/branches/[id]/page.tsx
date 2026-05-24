"use client";

import clsx from "clsx";
import { Building2, MapPin, Phone, Users } from "lucide-react";
import Link from "next/link";
import { FormEvent, ReactNode, use, useEffect, useMemo, useState } from "react";

import { Badge, Card, DataTable, SectionTitle } from "@/components/ui/primitives";
import { getBranchStats } from "@/lib/branch-utils";
import { formatDateTime } from "@/lib/date-utils";
import { formatUserRole, useDemoStore, useSessionUser } from "@/lib/demo-store";
import { formatMoney } from "@/lib/money";

const methodLabel = {
  faceId: "Face ID",
  card: "Карта",
  qr: "QR"
} as const;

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

export default function BranchDetailsPage({ params }: { params: Promise<{ id: string | string[] }> }) {
  const { id } = use(params);
  const data = useDemoStore((state) => state.data);
  const updateBranch = useDemoStore((state) => state.updateBranch);
  const user = useSessionUser();

  const branchId = Array.isArray(id) ? id[0] : id;
  const branch = data.branches.find((entry) => entry.id === branchId);
  const stats = useMemo(() => (branch ? getBranchStats(data, branch.id) : null), [branch, data]);

  const [name, setName] = useState("");
  const [address, setAddress] = useState("");
  const [phone, setPhone] = useState("");
  const [status, setStatus] = useState<"active" | "inactive">("active");
  const [formError, setFormError] = useState("");
  const [saved, setSaved] = useState(false);

  const canEdit = user.role === "owner" || user.role === "finance";

  useEffect(() => {
    if (!branch) return;
    setName(branch.name);
    setAddress(branch.address);
    setPhone(branch.phone);
    setStatus(branch.status);
  }, [branch]);

  if (!branch || !stats) {
    return <div className="p-6 text-sm text-[#5f698f]">Филиал не найден</div>;
  }

  const employees = data.users.filter((entry) => entry.branchIds.includes(branch.id));
  const recentSales = data.sales
    .filter((sale) => sale.branchId === branch.id)
    .slice(0, 10);
  const recentAccess = data.accessEvents
    .filter((event) => event.branchId === branch.id)
    .slice(0, 10);

  const submitUpdate = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSaved(false);

    if (!name.trim()) {
      setFormError("Укажите название филиала.");
      return;
    }

    try {
      updateBranch({
        id: branch.id,
        name: name.trim(),
        address: address.trim(),
        phone: phone.trim(),
        status
      });
      setFormError("");
      setSaved(true);
    } catch (error) {
      setFormError(error instanceof Error ? error.message : "Не удалось сохранить изменения");
    }
  };

  return (
    <div className="space-y-5">
      <Link href="/branches" className="inline-block text-sm text-[#4758f0] hover:text-[#3346d8]">
        ← К филиалам
      </Link>

      <SectionTitle title={branch.name} subtitle={branch.address || "Карточка филиала"} />

      <div className="grid gap-4 xl:grid-cols-[0.85fr_1.15fr]">
        <Card className="overflow-hidden p-0">
          <div className="border-b border-[#edf0ff] bg-gradient-to-r from-[#f7f8ff] via-[#f2f4ff] to-[#eef1ff] px-5 py-5">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xl font-semibold leading-tight tracking-[-0.02em] text-[#1d2546]">
                  {branch.name}
                </p>
                <p className="mt-1 text-sm text-[#8490b8]">{branch.address || "—"}</p>
                <p className="mt-1 text-sm text-[#8490b8]">{branch.phone || "—"}</p>
              </div>
              <Badge tone={branch.status === "active" ? "success" : "warning"}>
                {branch.status === "active" ? "Активен" : "Отключен"}
              </Badge>
            </div>
          </div>

          <div className="grid gap-3 p-4 sm:grid-cols-2">
            <ConditionTile icon={<Users className="h-3.5 w-3.5" />} label="Клиенты" value={stats.clientsCount} />
            <ConditionTile
              icon={<Building2 className="h-3.5 w-3.5" />}
              label="Сотрудники"
              value={stats.employeesCount}
            />
            <ConditionTile
              icon={<Phone className="h-3.5 w-3.5" />}
              label="Выручка"
              value={formatMoney(stats.revenue)}
            />
            <ConditionTile
              icon={<MapPin className="h-3.5 w-3.5" />}
              label="Проходы"
              value={`${stats.accessAllowed} / ${stats.accessDenied + stats.accessAllowed}`}
            />
            <ConditionTile
              icon={<Building2 className="h-3.5 w-3.5" />}
              label="Продажи"
              value={stats.salesCount}
              className="sm:col-span-1"
            />
            <ConditionTile
              icon={<Building2 className="h-3.5 w-3.5" />}
              label="Склад"
              value={`${stats.warehouseStock} ед.`}
              className="sm:col-span-1"
            />
          </div>
        </Card>

        {canEdit ? (
          <Card className="p-4">
            <p className="mb-4 text-base font-medium text-[#1d2546]">Редактирование</p>
            <form onSubmit={submitUpdate} className="space-y-3">
              <label className="block text-sm text-[#5f698f]">
                Название
                <input
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  className="mt-1 h-10 w-full rounded-xl border border-[#d9deff] bg-[#f8f9ff] px-3"
                />
              </label>
              <label className="block text-sm text-[#5f698f]">
                Адрес
                <input
                  value={address}
                  onChange={(event) => setAddress(event.target.value)}
                  className="mt-1 h-10 w-full rounded-xl border border-[#d9deff] bg-[#f8f9ff] px-3"
                />
              </label>
              <label className="block text-sm text-[#5f698f]">
                Телефон
                <input
                  value={phone}
                  onChange={(event) => setPhone(event.target.value)}
                  className="mt-1 h-10 w-full rounded-xl border border-[#d9deff] bg-[#f8f9ff] px-3"
                />
              </label>
              <label className="block text-sm text-[#5f698f]">
                Статус
                <select
                  value={status}
                  onChange={(event) => setStatus(event.target.value as "active" | "inactive")}
                  className="mt-1 h-10 w-full rounded-xl border border-[#d9deff] bg-[#f8f9ff] px-3"
                >
                  <option value="active">Активен</option>
                  <option value="inactive">Отключен</option>
                </select>
              </label>
              {formError ? <p className="text-sm text-[#d64565]">{formError}</p> : null}
              {saved ? <p className="text-sm text-[#2ea86a]">Изменения сохранены</p> : null}
              <button type="submit" className="h-10 w-full rounded-xl bg-[#5165ff] text-sm font-medium text-white">
                Сохранить
              </button>
            </form>
          </Card>
        ) : (
          <Card className="p-4">
            <p className="text-sm text-[#5f698f]">Редактирование доступно владельцу и финансам.</p>
          </Card>
        )}
      </div>

      <Card className="p-4">
        <p className="mb-3 text-base font-medium text-[#1d2546]">Сотрудники филиала</p>
        <DataTable
          headers={["Сотрудник", "Роль", "E-mail", "Статус"]}
          rowHrefs={employees.map((employee) => `/employees/${employee.id}`)}
          rows={employees.map((employee) => [
            employee.name,
            formatUserRole(employee.role),
            employee.email,
            employee.status === "active" ? "Активен" : "Неактивен"
          ])}
        />
      </Card>

      <div className="grid gap-4 xl:grid-cols-2">
        <Card className="p-4">
          <p className="mb-3 text-base font-medium text-[#1d2546]">Последние продажи</p>
          <DataTable
            headers={["Дата", "Клиент", "Сумма"]}
            rows={recentSales.map((sale) => {
              const client = data.clients.find((entry) => entry.id === sale.clientId);
              return [formatDateTime(sale.createdAt), client?.fullName ?? sale.clientId, formatMoney(sale.total)];
            })}
          />
        </Card>

        <Card className="p-4">
          <p className="mb-3 text-base font-medium text-[#1d2546]">Последние проходы</p>
          <DataTable
            headers={["Время", "Клиент", "Метод", "Статус"]}
            rows={recentAccess.map((event) => {
              const client = data.clients.find((entry) => entry.id === event.clientId);
              return [
                formatDateTime(event.createdAt),
                client?.fullName ?? event.clientId,
                methodLabel[event.method],
                event.status === "allowed" ? "Разрешён" : "Запрещён"
              ];
            })}
          />
        </Card>
      </div>
    </div>
  );
}
