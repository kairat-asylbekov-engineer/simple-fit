"use client";

import { FormEvent, useMemo, useState } from "react";

import { ExportActions } from "@/components/shared/ExportActions";
import { Card, DataTable, Modal, SectionTitle } from "@/components/ui/primitives";
import { useBranchScoped, useDemoStore } from "@/lib/demo-store";
import { findTrainerProfile, getTrainerPersonalSales } from "@/lib/trainer-utils";

export default function TrainersPage() {
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [branchId, setBranchId] = useState("");
  const [specialization, setSpecialization] = useState("");
  const [baseSalary, setBaseSalary] = useState("");
  const [commissionPercent, setCommissionPercent] = useState("");
  const [formError, setFormError] = useState("");

  const createTrainer = useDemoStore((state) => state.createTrainer);

  const scoped = useBranchScoped((data, branchId, role) => {
    const trainers =
      role === "owner" || role === "finance"
        ? data.users.filter((user) => user.role === "trainer")
        : data.users.filter((user) => user.role === "trainer" && user.branchIds.includes(branchId));

    return {
      trainers: trainers.map((trainer) => ({
        trainer,
        specialization: findTrainerProfile(data, trainer.id)?.specialization ?? "—",
        personalSalesCount: getTrainerPersonalSales(data, trainer.id).length
      })),
      branches: data.branches
    };
  });

  const resetForm = () => {
    setFormError("");
    setName("");
    setEmail("");
    setBranchId("");
    setSpecialization("");
    setBaseSalary("");
    setCommissionPercent("");
  };

  const submitCreateTrainer = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!name.trim()) {
      setFormError("Укажите ФИО тренера.");
      return;
    }

    if (!email.includes("@")) {
      setFormError("Введите корректный e-mail.");
      return;
    }

    if (!branchId) {
      setFormError("Выберите филиал.");
      return;
    }

    if (!specialization.trim()) {
      setFormError("Укажите специализацию.");
      return;
    }

    const salary = Number(baseSalary);
    if (!baseSalary.trim() || Number.isNaN(salary) || salary < 0) {
      setFormError("Укажите корректный оклад.");
      return;
    }

    const commission = Number(commissionPercent);
    if (!commissionPercent.trim() || Number.isNaN(commission) || commission < 0 || commission > 100) {
      setFormError("Укажите корректный процент комиссии (0–100).");
      return;
    }

    createTrainer({
      name: name.trim(),
      email: email.trim(),
      branchId,
      specialization: specialization.trim(),
      baseSalary: salary,
      commissionPercent: commission
    });

    resetForm();
    setIsCreateOpen(false);
  };

  const exportTable = useMemo(() => {
    const today = new Date().toISOString().slice(0, 10);
    return {
      filename: `trainers-${today}`,
      title: "Тренеры",
      headers: ["Тренер", "Филиал", "Специализация", "Перс. продажи"],
      rows: scoped.trainers.map(({ trainer, specialization, personalSalesCount }) => [
        trainer.name,
        scoped.branches.find((branch) => branch.id === trainer.branchIds[0])?.name ?? "—",
        specialization,
        String(personalSalesCount)
      ])
    };
  }, [scoped]);

  return (
    <div className="space-y-5">
      <SectionTitle
        title="Тренеры"
        subtitle="Направления, филиалы и персональные продажи"
        action={
          <div className="flex items-center gap-2">
            <ExportActions table={exportTable} />
            <button
              onClick={() => {
                setIsCreateOpen(true);
                setFormError("");
              }}
              className="h-10 shrink-0 rounded-xl bg-[#5164ff] px-4 text-sm font-medium text-white"
            >
              Добавить тренера
            </button>
          </div>
        }
      />

      <Modal
        open={isCreateOpen}
        onClose={() => {
          setIsCreateOpen(false);
          setFormError("");
        }}
        title="Новый тренер"
      >
        <form onSubmit={submitCreateTrainer} className="space-y-3">
          <div className="grid gap-3 md:grid-cols-2">
            <input
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="ФИО"
              className="h-10 rounded-xl border border-[#d8deff] bg-[#f8f9ff] px-3"
            />
            <input
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="E-mail"
              className="h-10 rounded-xl border border-[#d8deff] bg-[#f8f9ff] px-3"
            />
            <select
              value={branchId}
              onChange={(event) => setBranchId(event.target.value)}
              className="h-10 rounded-xl border border-[#d8deff] bg-[#f8f9ff] px-3"
            >
              <option value="">Выберите филиал</option>
              {scoped.branches.map((branch) => (
                <option key={branch.id} value={branch.id}>
                  {branch.name}
                </option>
              ))}
            </select>
            <input
              value={specialization}
              onChange={(event) => setSpecialization(event.target.value)}
              placeholder="Специализация"
              className="h-10 rounded-xl border border-[#d8deff] bg-[#f8f9ff] px-3"
            />
            <input
              value={baseSalary}
              onChange={(event) => setBaseSalary(event.target.value)}
              placeholder="Оклад, ₽"
              type="number"
              min={0}
              className="h-10 rounded-xl border border-[#d8deff] bg-[#f8f9ff] px-3"
            />
            <input
              value={commissionPercent}
              onChange={(event) => setCommissionPercent(event.target.value)}
              placeholder="% комиссии"
              type="number"
              min={0}
              max={100}
              className="h-10 rounded-xl border border-[#d8deff] bg-[#f8f9ff] px-3"
            />
          </div>

          {formError ? <p className="text-sm text-[#be3959]">{formError}</p> : null}

          <div className="flex items-center gap-3 pt-1">
            <button type="submit" className="h-10 rounded-xl bg-[#5164ff] px-4 text-sm font-medium text-white">
              Сохранить тренера
            </button>
            <button
              type="button"
              onClick={() => {
                setIsCreateOpen(false);
                setFormError("");
              }}
              className="h-10 rounded-xl border border-[#d8deff] bg-white px-4 text-sm font-medium text-[#647098]"
            >
              Отмена
            </button>
          </div>
        </form>
      </Modal>

      <Card className="p-4">
        <DataTable
          headers={["Тренер", "Филиал", "Специализация", "Персональные продажи"]}
          rowHrefs={scoped.trainers.map(({ trainer }) => `/trainers/${trainer.id}`)}
          rows={scoped.trainers.map(({ trainer, specialization, personalSalesCount }) => [
            trainer.name,
            scoped.branches.find((branch) => branch.id === trainer.branchIds[0])?.name ?? "—",
            specialization,
            String(personalSalesCount)
          ])}
        />
      </Card>
    </div>
  );
}
