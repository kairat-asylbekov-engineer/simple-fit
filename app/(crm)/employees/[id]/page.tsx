"use client";

import clsx from "clsx";
import { Briefcase, Mail, MapPin, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { FormEvent, ReactNode, use, useEffect, useState } from "react";

import { Badge, Card, SectionTitle } from "@/components/ui/primitives";
import { formatUserRole, useDemoStore } from "@/lib/demo-store";
import { formatMoney } from "@/lib/money";
import { UserRole } from "@/types/crm";

const roles: UserRole[] = ["owner", "branchManager", "reception", "trainer", "finance"];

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

export default function EmployeeDetailsPage({ params }: { params: Promise<{ id: string | string[] }> }) {
  const { id } = use(params);
  const data = useDemoStore((state) => state.data);
  const updateEmployee = useDemoStore((state) => state.updateEmployee);

  const employeeId = Array.isArray(id) ? id[0] : id;
  const employee = data.users.find((user) => user.id === employeeId);
  const profile = data.trainerProfiles?.find((entry) => entry.userId === employeeId);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [employeeRole, setEmployeeRole] = useState<UserRole>("reception");
  const [branchIds, setBranchIds] = useState<string[]>([]);
  const [status, setStatus] = useState<"active" | "inactive">("active");
  const [specialization, setSpecialization] = useState("");
  const [baseSalary, setBaseSalary] = useState(0);
  const [commissionPercent, setCommissionPercent] = useState(0);
  const [formError, setFormError] = useState("");
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (!employee) return;
    setName(employee.name);
    setEmail(employee.email);
    setEmployeeRole(employee.role);
    setBranchIds(employee.branchIds);
    setStatus(employee.status);
    setSpecialization(profile?.specialization ?? "");
    setBaseSalary(profile?.baseSalary ?? 0);
    setCommissionPercent(profile?.commissionPercent ?? 0);
  }, [employee, profile]);

  if (!employee) {
    return <div className="p-6 text-sm text-[#5f698f]">Сотрудник не найден</div>;
  }

  const branchNames = employee.branchIds
    .map((branchId) => data.branches.find((branch) => branch.id === branchId)?.name ?? branchId)
    .join(", ");

  const toggleBranch = (branchId: string) => {
    setBranchIds((prev) =>
      prev.includes(branchId) ? prev.filter((entry) => entry !== branchId) : [...prev, branchId]
    );
  };

  const submitUpdate = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSaved(false);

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
      updateEmployee({
        userId: employee.id,
        name: name.trim(),
        email: email.trim(),
        role: employeeRole,
        branchIds,
        status,
        specialization: employeeRole === "trainer" ? specialization : undefined,
        baseSalary: employeeRole === "trainer" ? baseSalary : undefined,
        commissionPercent: employeeRole === "trainer" ? commissionPercent : undefined
      });
      setFormError("");
      setSaved(true);
    } catch (error) {
      setFormError(error instanceof Error ? error.message : "Не удалось сохранить изменения");
    }
  };

  const isOwner = employee.id === "u-owner";

  return (
    <div className="space-y-5">
      <Link href="/employees" className="inline-block text-sm text-[#4758f0] hover:text-[#3346d8]">
        ← К сотрудникам
      </Link>

      <SectionTitle title={employee.name} subtitle={formatUserRole(employee.role)} />

      <div className="grid gap-4 xl:grid-cols-[0.85fr_1.15fr]">
        <Card className="overflow-hidden p-0">
          <div className="border-b border-[#edf0ff] bg-gradient-to-r from-[#f7f8ff] via-[#f2f4ff] to-[#eef1ff] px-5 py-5">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xl font-semibold leading-tight tracking-[-0.02em] text-[#1d2546]">
                  {employee.name}
                </p>
                <p className="mt-1 text-sm text-[#8490b8]">{employee.email}</p>
              </div>
              <div className="flex flex-col items-end gap-2">
                <Badge tone="primary">{formatUserRole(employee.role)}</Badge>
                <Badge tone={employee.status === "active" ? "success" : "warning"}>
                  {employee.status === "active" ? "Активен" : "Неактивен"}
                </Badge>
              </div>
            </div>
          </div>

          <div className="grid gap-3 p-4 sm:grid-cols-2">
            <ConditionTile icon={<Mail className="h-3.5 w-3.5" />} label="E-mail" value={employee.email} />
            <ConditionTile
              icon={<Briefcase className="h-3.5 w-3.5" />}
              label="Роль"
              value={formatUserRole(employee.role)}
            />
            <ConditionTile
              icon={<MapPin className="h-3.5 w-3.5" />}
              label="Филиалы"
              value={branchNames || "—"}
              className="sm:col-span-2"
            />
            {employee.role === "trainer" && profile ? (
              <>
                <ConditionTile
                  icon={<ShieldCheck className="h-3.5 w-3.5" />}
                  label="Специализация"
                  value={profile.specialization}
                />
                <ConditionTile
                  icon={<ShieldCheck className="h-3.5 w-3.5" />}
                  label="Оклад"
                  value={formatMoney(profile.baseSalary)}
                />
              </>
            ) : null}
          </div>

          {employee.role === "trainer" ? (
            <div className="border-t border-[#edf0ff] px-4 py-3">
              <Link href={`/trainers/${employee.id}`} className="text-sm text-[#4758f0] hover:text-[#3346d8]">
                Открыть профиль тренера →
              </Link>
            </div>
          ) : null}
        </Card>

        <Card className="p-4">
          <p className="mb-4 text-base font-medium text-[#1d2546]">Редактирование</p>
          <form onSubmit={submitUpdate} className="space-y-3">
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
                disabled={isOwner}
                className="mt-1 h-10 w-full rounded-xl border border-[#d9deff] bg-[#f8f9ff] px-3 disabled:opacity-60"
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
                {data.branches.map((branch) => {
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
            {saved ? <p className="text-sm text-[#2ea86a]">Изменения сохранены</p> : null}
            <button type="submit" className="h-10 w-full rounded-xl bg-[#5165ff] text-sm font-medium text-white">
              Сохранить
            </button>
          </form>
        </Card>
      </div>
    </div>
  );
}
