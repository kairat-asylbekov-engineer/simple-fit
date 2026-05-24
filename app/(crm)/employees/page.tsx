"use client";

import clsx from "clsx";
import { FormEvent, useState } from "react";

import { Badge, Card, DataTable, Modal, SectionTitle } from "@/components/ui/primitives";
import { formatUserRole, useBranchScoped, useDemoStore } from "@/lib/demo-store";
import { UserRole } from "@/types/crm";

const roles: UserRole[] = ["owner", "branchManager", "reception", "trainer", "finance"];

export default function EmployeesPage() {
  const createEmployee = useDemoStore((state) => state.createEmployee);

  const scoped = useBranchScoped((data, branchId, role) => ({
    users:
      role === "owner" || role === "finance"
        ? data.users
        : data.users.filter((user) => user.branchIds.includes(branchId)),
    branches: data.branches,
    canCreate: role === "owner" || role === "finance"
  }));

  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [employeeRole, setEmployeeRole] = useState<UserRole>("reception");
  const [branchIds, setBranchIds] = useState<string[]>([]);
  const [status, setStatus] = useState<"active" | "inactive">("active");
  const [specialization, setSpecialization] = useState("");
  const [baseSalary, setBaseSalary] = useState(0);
  const [commissionPercent, setCommissionPercent] = useState(0);
  const [formError, setFormError] = useState("");

  const resetForm = () => {
    setName("");
    setEmail("");
    setEmployeeRole("reception");
    setBranchIds([]);
    setStatus("active");
    setSpecialization("");
    setBaseSalary(0);
    setCommissionPercent(0);
    setFormError("");
  };

  const toggleBranch = (branchId: string) => {
    setBranchIds((prev) =>
      prev.includes(branchId) ? prev.filter((id) => id !== branchId) : [...prev, branchId]
    );
  };

  const submitCreate = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!name.trim()) {
      setFormError("Укажите ФИО сотрудника.");
      return;
    }

    if (!email.includes("@")) {
      setFormError("Введите корректный e-mail.");
      return;
    }

    if (branchIds.length === 0) {
      setFormError("Выберите хотя бы один филиал.");
      return;
    }

    try {
      createEmployee({
        name: name.trim(),
        email: email.trim(),
        role: employeeRole,
        branchIds,
        status,
        specialization: employeeRole === "trainer" ? specialization : undefined,
        baseSalary: employeeRole === "trainer" ? baseSalary : undefined,
        commissionPercent: employeeRole === "trainer" ? commissionPercent : undefined
      });
      resetForm();
      setIsCreateOpen(false);
    } catch (error) {
      setFormError(error instanceof Error ? error.message : "Не удалось создать сотрудника");
    }
  };

  return (
    <div className="space-y-5">
      <SectionTitle
        title="Сотрудники"
        subtitle="Команда, роли и филиальная привязка"
        action={
          scoped.canCreate ? (
            <button
              type="button"
              onClick={() => {
                setFormError("");
                setIsCreateOpen(true);
              }}
              className="h-10 shrink-0 rounded-xl bg-[#5164ff] px-4 text-sm font-medium text-white"
            >
              Добавить сотрудника
            </button>
          ) : undefined
        }
      />
      <Card className="p-4">
        <DataTable
          headers={["Сотрудник", "Роль", "Филиалы", "Статус"]}
          rowHrefs={scoped.users.map((user) => `/employees/${user.id}`)}
          rows={scoped.users.map((user) => [
            user.name,
            formatUserRole(user.role),
            user.branchIds
              .map((id) => scoped.branches.find((branch) => branch.id === id)?.name ?? id)
              .join(", "),
            <Badge key={user.id} tone={user.status === "active" ? "success" : "warning"}>
              {user.status === "active" ? "Активен" : "Неактивен"}
            </Badge>
          ])}
        />
      </Card>

      <Modal open={isCreateOpen} onClose={() => setIsCreateOpen(false)} title="Добавить сотрудника">
        <form onSubmit={submitCreate} className="space-y-3">
          <label className="block text-sm text-[#5f698f]">
            ФИО
            <input
              value={name}
              onChange={(event) => setName(event.target.value)}
              className="mt-1 h-10 w-full rounded-xl border border-[#d9deff] bg-[#f8f9ff] px-3"
            />
          </label>
          <label className="block text-sm text-[#5f698f]">
            E-mail
            <input
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              className="mt-1 h-10 w-full rounded-xl border border-[#d9deff] bg-[#f8f9ff] px-3"
            />
          </label>
          <label className="block text-sm text-[#5f698f]">
            Роль
            <select
              value={employeeRole}
              onChange={(event) => setEmployeeRole(event.target.value as UserRole)}
              className="mt-1 h-10 w-full rounded-xl border border-[#d9deff] bg-[#f8f9ff] px-3"
            >
              {roles.map((role) => (
                <option key={role} value={role}>
                  {formatUserRole(role)}
                </option>
              ))}
            </select>
          </label>
          <div>
            <p className="text-sm text-[#5f698f]">Филиалы</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {scoped.branches.map((branch) => {
                const selected = branchIds.includes(branch.id);
                return (
                  <button
                    key={branch.id}
                    type="button"
                    onClick={() => toggleBranch(branch.id)}
                    className={clsx(
                      "rounded-lg px-3 py-1.5 text-sm",
                      selected ? "bg-[#e9edff] text-[#3d50e6]" : "bg-[#f4f6ff] text-[#68739a]"
                    )}
                  >
                    {branch.name}
                  </button>
                );
              })}
            </div>
          </div>
          <label className="block text-sm text-[#5f698f]">
            Статус
            <select
              value={status}
              onChange={(event) => setStatus(event.target.value as "active" | "inactive")}
              className="mt-1 h-10 w-full rounded-xl border border-[#d9deff] bg-[#f8f9ff] px-3"
            >
              <option value="active">Активен</option>
              <option value="inactive">Неактивен</option>
            </select>
          </label>
          {employeeRole === "trainer" ? (
            <>
              <label className="block text-sm text-[#5f698f]">
                Специализация
                <input
                  value={specialization}
                  onChange={(event) => setSpecialization(event.target.value)}
                  className="mt-1 h-10 w-full rounded-xl border border-[#d9deff] bg-[#f8f9ff] px-3"
                />
              </label>
              <label className="block text-sm text-[#5f698f]">
                Оклад
                <input
                  type="number"
                  min={0}
                  value={baseSalary}
                  onChange={(event) => setBaseSalary(Number(event.target.value))}
                  className="mt-1 h-10 w-full rounded-xl border border-[#d9deff] bg-[#f8f9ff] px-3"
                />
              </label>
              <label className="block text-sm text-[#5f698f]">
                Комиссия, %
                <input
                  type="number"
                  min={0}
                  max={100}
                  value={commissionPercent}
                  onChange={(event) => setCommissionPercent(Number(event.target.value))}
                  className="mt-1 h-10 w-full rounded-xl border border-[#d9deff] bg-[#f8f9ff] px-3"
                />
              </label>
            </>
          ) : null}
          {formError ? <p className="text-sm text-[#d64565]">{formError}</p> : null}
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setIsCreateOpen(false)}
              className="h-10 flex-1 rounded-xl border border-[#d9deff] bg-white text-sm font-medium text-[#4f597f]"
            >
              Отмена
            </button>
            <button type="submit" className="h-10 flex-1 rounded-xl bg-[#5165ff] text-sm font-medium text-white">
              Создать
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
