"use client";

import { FormEvent, useState } from "react";

import { Badge, Card, DataTable, Modal, SectionTitle } from "@/components/ui/primitives";
import { useDemoStore, useSessionUser, useVisibleBranches } from "@/lib/demo-store";

export default function BranchesPage() {
  const branches = useVisibleBranches();
  const user = useSessionUser();
  const createBranch = useDemoStore((state) => state.createBranch);

  const canCreate = user.role === "owner" || user.role === "finance";

  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [name, setName] = useState("");
  const [address, setAddress] = useState("");
  const [phone, setPhone] = useState("");
  const [status, setStatus] = useState<"active" | "inactive">("active");
  const [formError, setFormError] = useState("");

  const resetForm = () => {
    setName("");
    setAddress("");
    setPhone("");
    setStatus("active");
    setFormError("");
  };

  const submitCreate = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!name.trim()) {
      setFormError("Укажите название филиала.");
      return;
    }

    try {
      createBranch({
        name: name.trim(),
        address: address.trim(),
        phone: phone.trim(),
        status
      });
      resetForm();
      setIsCreateOpen(false);
    } catch (error) {
      setFormError(error instanceof Error ? error.message : "Не удалось создать филиал");
    }
  };

  return (
    <div className="space-y-5">
      <SectionTitle
        title="Филиалы"
        subtitle="Сетевое управление и статус филиалов"
        action={
          canCreate ? (
            <button
              type="button"
              onClick={() => {
                setFormError("");
                setIsCreateOpen(true);
              }}
              className="h-10 shrink-0 rounded-xl bg-[#5164ff] px-4 text-sm font-medium text-white"
            >
              Добавить филиал
            </button>
          ) : undefined
        }
      />
      <Card className="p-4">
        <DataTable
          headers={["Филиал", "Адрес", "Телефон", "Статус"]}
          rowHrefs={branches.map((branch) => `/branches/${branch.id}`)}
          rows={branches.map((branch) => [
            branch.name,
            branch.address,
            branch.phone,
            <Badge key={branch.id} tone={branch.status === "active" ? "success" : "warning"}>
              {branch.status === "active" ? "Активен" : "Отключен"}
            </Badge>
          ])}
        />
      </Card>

      <Modal open={isCreateOpen} onClose={() => setIsCreateOpen(false)} title="Добавить филиал">
        <form onSubmit={submitCreate} className="space-y-3">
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
