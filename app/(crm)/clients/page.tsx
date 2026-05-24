"use client";

import clsx from "clsx";
import { FormEvent, useMemo, useState } from "react";

import { Badge, DataTable, Modal, SectionTitle } from "@/components/ui/primitives";
import { ExportActions } from "@/components/shared/ExportActions";
import { useBranchScoped, useDemoStore } from "@/lib/demo-store";

export default function ClientsPage() {
  const [search] = useState("");
  const [tag] = useState("all");
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [primaryBranchId, setPrimaryBranchId] = useState("");
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [customTag, setCustomTag] = useState("");
  const [formError, setFormError] = useState("");

  const createClient = useDemoStore((state) => state.createClient);

  const { clients, branches } = useBranchScoped((data, branchId, role) => ({
    branches: data.branches,
    clients:
      role === "owner" || role === "finance"
        ? data.clients
        : data.clients.filter((client) => client.primaryBranchId === branchId)
  }));

  const availableTags = useMemo(
    () => Array.from(new Set(clients.flatMap((client) => client.tags))).sort(),
    [clients]
  );

  const toggleTag = (value: string) => {
    setSelectedTags((prev) =>
      prev.includes(value) ? prev.filter((item) => item !== value) : [...prev, value]
    );
  };

  const addCustomTag = () => {
    const trimmed = customTag.trim();
    if (!trimmed || selectedTags.includes(trimmed)) return;
    setSelectedTags((prev) => [...prev, trimmed]);
    setCustomTag("");
  };

  const resetForm = () => {
    setFormError("");
    setFullName("");
    setPhone("");
    setEmail("");
    setPrimaryBranchId("");
    setSelectedTags([]);
    setCustomTag("");
  };

  const submitCreateClient = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!fullName.trim()) {
      setFormError("Укажите имя клиента.");
      return;
    }

    if (!phone.trim()) {
      setFormError("Укажите телефон.");
      return;
    }

    if (!email.includes("@")) {
      setFormError("Введите корректный e-mail.");
      return;
    }

    if (!primaryBranchId) {
      setFormError("Выберите филиал.");
      return;
    }

    createClient({
      fullName: fullName.trim(),
      phone: phone.trim(),
      email: email.trim(),
      primaryBranchId,
      tags: selectedTags
    });

    resetForm();
    setIsCreateOpen(false);
  };

  const filtered = clients.filter((client) => {
    const bySearch =
      client.fullName.toLowerCase().includes(search.toLowerCase()) ||
      client.phone.includes(search) ||
      client.email.toLowerCase().includes(search.toLowerCase());
    const byTag = tag === "all" || client.tags.includes(tag);
    return bySearch && byTag;
  });

  const exportTable = useMemo(() => {
    const today = new Date().toISOString().slice(0, 10);
    return {
      filename: `clients-${today}`,
      title: "Клиенты",
      headers: ["ФИО", "Телефон", "E-mail", "Филиал", "Теги", "Статус"],
      rows: filtered.map((client) => {
        const branch = branches.find((item) => item.id === client.primaryBranchId);
        return [
          client.fullName,
          client.phone,
          client.email,
          branch?.name ?? "—",
          client.tags.join(", ") || "—",
          client.debt > 0 ? "Долг" : "ОК"
        ];
      })
    };
  }, [filtered, branches]);

  return (
    <div className="space-y-5">
      <SectionTitle
        title="Клиенты"
        subtitle="Единая база клиентов с фильтрами по тегам и филиалам"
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
              Добавить клиента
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
        title="Новый клиент"
      >
        <form onSubmit={submitCreateClient} className="space-y-3">
          <div className="grid gap-3 md:grid-cols-2">
            <input
              value={fullName}
              onChange={(event) => setFullName(event.target.value)}
              placeholder="ФИО"
              className="h-10 rounded-xl border border-[#d8deff] bg-[#f8f9ff] px-3"
            />
            <input
              value={phone}
              onChange={(event) => setPhone(event.target.value)}
              placeholder="Телефон"
              className="h-10 rounded-xl border border-[#d8deff] bg-[#f8f9ff] px-3"
            />
            <input
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="E-mail"
              className="h-10 rounded-xl border border-[#d8deff] bg-[#f8f9ff] px-3"
            />
            <select
              value={primaryBranchId}
              onChange={(event) => setPrimaryBranchId(event.target.value)}
              className="h-10 rounded-xl border border-[#d8deff] bg-[#f8f9ff] px-3"
            >
              <option value="">Выберите филиал</option>
              {branches.map((branch) => (
                <option key={branch.id} value={branch.id}>
                  {branch.name}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-2">
            <p className="text-sm font-medium text-[#1d2546]">Теги</p>
            {selectedTags.length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {selectedTags.map((value) => (
                  <span key={value} className="inline-flex items-center gap-1">
                    <Badge tone="primary">{value}</Badge>
                    <button
                      type="button"
                      onClick={() => toggleTag(value)}
                      className="text-xs text-[#6a7398] hover:text-[#be3959]"
                      aria-label={`Удалить тег ${value}`}
                    >
                      ×
                    </button>
                  </span>
                ))}
              </div>
            ) : (
              <p className="text-xs text-[#647098]">Теги не выбраны</p>
            )}
            {availableTags.length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {availableTags.map((value) => {
                  const isSelected = selectedTags.includes(value);
                  return (
                    <button
                      key={value}
                      type="button"
                      onClick={() => toggleTag(value)}
                      className={clsx(
                        "rounded-full border px-2 py-1 text-xs font-medium transition-colors",
                        isSelected
                          ? "border-[#ced5ff] bg-[#eef0ff] text-[#4758f0]"
                          : "border-[#dfe4ff] bg-[#f2f4ff] text-[#5e6689] hover:border-[#ced5ff]"
                      )}
                    >
                      {value}
                    </button>
                  );
                })}
              </div>
            ) : null}
            <div className="flex gap-2">
              <input
                value={customTag}
                onChange={(event) => setCustomTag(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === "Enter") {
                    event.preventDefault();
                    addCustomTag();
                  }
                }}
                placeholder="Свой тег"
                className="h-10 flex-1 rounded-xl border border-[#d8deff] bg-[#f8f9ff] px-3"
              />
              <button
                type="button"
                onClick={addCustomTag}
                className="h-10 rounded-xl border border-[#d8deff] bg-white px-4 text-sm font-medium text-[#4758f0]"
              >
                Добавить
              </button>
            </div>
          </div>

          {formError ? <p className="text-sm text-[#be3959]">{formError}</p> : null}

          <div className="flex items-center gap-3 pt-1">
            <button type="submit" className="h-10 rounded-xl bg-[#5164ff] px-4 text-sm font-medium text-white">
              Сохранить клиента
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

      <DataTable
        headers={["Клиент", "E-mail", "Филиал", "Теги", "Статус"]}
        rowHrefs={filtered.map((client) => `/clients/${client.id}`)}
        rows={filtered.map((client) => {
          const branch = branches.find((item) => item.id === client.primaryBranchId);
          return [
            <div key="name">
              <p className="font-semibold text-[#1d2546]">{client.fullName}</p>
              <p className="text-xs text-[#647098]">{client.phone}</p>
            </div>,
            <span key="email" className="text-[#647098]">{client.email}</span>,
            <span key="branch">{branch?.name ?? "—"}</span>,
            <div key="tags" className="flex flex-wrap gap-1">
              {client.tags.map((value) => (
                <Badge key={value}>{value}</Badge>
              ))}
            </div>,
            <Badge key="status" tone={client.debt > 0 ? "danger" : "success"}>
              {client.debt > 0 ? "Долг" : "ОК"}
            </Badge>
          ];
        })}
      />
    </div>
  );
}
