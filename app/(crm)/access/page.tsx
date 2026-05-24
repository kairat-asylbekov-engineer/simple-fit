"use client";

import clsx from "clsx";
import { CheckCircle2, CreditCard, QrCode, ScanFace, Search, XCircle } from "lucide-react";
import Image from "next/image";
import { useMemo, useState } from "react";

import { Badge, Card, DataTable, SectionTitle } from "@/components/ui/primitives";
import { findClientMembership, useDemoStore } from "@/lib/demo-store";
import { formatDateTime } from "@/lib/date-utils";

const methods = [
  { key: "faceId" as const, label: "Face ID", icon: ScanFace },
  { key: "card" as const, label: "Карта", icon: CreditCard },
  { key: "qr" as const, label: "QR", icon: QrCode }
];

const methodLabel: Record<(typeof methods)[number]["key"], string> = {
  faceId: "Face ID",
  card: "Карта",
  qr: "QR"
};

const PICKER_LIMIT = 8;

function matchesClientSearch(
  client: { fullName: string; phone: string; email: string; cardNumber: string; qrCode: string },
  query: string
) {
  const normalized = query.trim().toLowerCase();
  if (!normalized) return true;
  return (
    client.fullName.toLowerCase().includes(normalized) ||
    client.phone.includes(normalized) ||
    client.email.toLowerCase().includes(normalized) ||
    client.cardNumber.toLowerCase().includes(normalized) ||
    client.qrCode.toLowerCase().includes(normalized)
  );
}

export default function AccessPage() {
  const [clientId, setClientId] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [method, setMethod] = useState<"faceId" | "card" | "qr">("faceId");
  const [result, setResult] = useState<{ status: "allowed" | "denied"; reason: string } | null>(null);

  const data = useDemoStore((state) => state.data);
  const session = useDemoStore((state) => state.session);
  const checkAccess = useDemoStore((state) => state.checkAccess);

  const selectedClient = useMemo(
    () => (clientId ? data.clients.find((client) => client.id === clientId) : undefined),
    [clientId, data.clients]
  );

  const pickerClients = useMemo(() => {
    const trimmed = searchQuery.trim();
    if (!trimmed) return [];
    return data.clients.filter((client) => matchesClientSearch(client, trimmed)).slice(0, PICKER_LIMIT);
  }, [data.clients, searchQuery]);

  const selectedMembership = selectedClient ? findClientMembership(data, selectedClient.id) : undefined;
  const today = new Date().toISOString().slice(0, 10);

  const membershipHint = () => {
    if (!selectedMembership) return "Нет активного абонемента";
    if (selectedMembership.status === "frozen") return "Абонемент заморожен";
    if (selectedMembership.activationDate > today) return "Активация отложена";
    return "Активный абонемент";
  };

  const runCheck = () => {
    if (!selectedClient) return;
    const verdict = checkAccess({
      clientId: selectedClient.id,
      branchId: session.selectedBranchId,
      method
    });
    setResult(verdict);
  };

  return (
    <div className="space-y-5">
      <SectionTitle title="Доступ в клуб" subtitle="Симулятор прохода через Face ID, карту и QR" />

      <div className="grid gap-4 md:grid-cols-3">
        <Card className="p-4">
          <p className="label">Успешные проходы сегодня</p>
          <p className="value">{data.accessEvents.filter((event) => event.status === "allowed").length}</p>
        </Card>
        <Card className="p-4">
          <p className="label">Отказы</p>
          <p className="value">{data.accessEvents.filter((event) => event.status === "denied").length}</p>
        </Card>
        <Card className="p-4">
          <p className="label">Гостевые проходы</p>
          <p className="value">4</p>
        </Card>
      </div>

      <div className="grid gap-4 xl:grid-cols-[1.1fr_1fr]">
        <Card className="overflow-hidden p-0">
          <div className="border-b border-[#edf0ff] bg-gradient-to-r from-[#f7f8ff] via-[#f2f4ff] to-[#eef1ff] px-5 py-4">
            <p className="text-base font-medium text-[#1d2546]">Симулятор проверки</p>
            <p className="mt-1 text-sm text-[#8490b8]">Выберите клиента и способ идентификации</p>
          </div>

          <div className="space-y-4 p-4">
            <div className="space-y-2">
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8490b8]" />
                <input
                  value={searchQuery}
                  onChange={(event) => setSearchQuery(event.target.value)}
                  placeholder="Поиск по имени, телефону, карте, e-mail"
                  className="h-10 w-full rounded-xl border border-[#d9deff] bg-[#f8f9ff] pl-9 pr-3 text-sm text-[#1d2546] placeholder:text-[#8490b8]"
                />
              </div>

              <div className="overflow-hidden rounded-xl border border-[#e8ecff]">
                {!searchQuery.trim() ? (
                  <p className="px-3.5 py-3 text-sm text-[#8490b8]">Начните ввод для поиска</p>
                ) : pickerClients.length === 0 ? (
                  <p className="px-3.5 py-3 text-sm text-[#8490b8]">Клиенты не найдены</p>
                ) : (
                  pickerClients.map((client) => {
                    const isSelected = selectedClient?.id === client.id;
                    return (
                      <button
                        key={client.id}
                        type="button"
                        onClick={() => {
                          setClientId(client.id);
                          setResult(null);
                        }}
                        className={clsx(
                          "flex w-full items-center gap-3 border-b border-[#edf0ff] px-3.5 py-2.5 text-left transition last:border-b-0",
                          isSelected ? "bg-[#eef1ff]" : "bg-white hover:bg-[#f8f9ff]"
                        )}
                      >
                        <Image
                          src={client.photoUrl}
                          alt={client.fullName}
                          width={32}
                          height={32}
                          className="rounded-full object-cover"
                        />
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-medium text-[#1d2546]">{client.fullName}</p>
                          <p className="truncate text-xs text-[#8490b8]">{client.phone}</p>
                        </div>
                      </button>
                    );
                  })
                )}
              </div>
            </div>

            {selectedClient ? (
              <div className="flex items-center gap-3 rounded-xl border border-[#e8ecff] bg-[#f8f9ff] px-3.5 py-3">
                <Image
                  src={selectedClient.photoUrl}
                  alt={selectedClient.fullName}
                  width={48}
                  height={48}
                  className="rounded-full object-cover ring-2 ring-white"
                />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-[#1d2546]">{selectedClient.fullName}</p>
                  <p className="text-xs text-[#8490b8]">{selectedClient.phone}</p>
                  <p className="mt-1 text-xs text-[#68739a]">{membershipHint()}</p>
                </div>
              </div>
            ) : null}

            <div className="grid grid-cols-3 gap-2">
              {methods.map((entry) => {
                const Icon = entry.icon;
                const isActive = method === entry.key;
                return (
                  <button
                    key={entry.key}
                    type="button"
                    onClick={() => setMethod(entry.key)}
                    className={clsx(
                      "flex h-24 flex-col items-center justify-center gap-2 rounded-xl border text-sm font-medium transition",
                      isActive
                        ? "border-[#5165ff] bg-[#5165ff] text-white"
                        : "border-[#e8ecff] bg-[#f8f9ff] text-[#68739a] hover:border-[#d9deff]"
                    )}
                  >
                    <Icon className="h-6 w-6" />
                    {entry.label}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={runCheck}
              disabled={!selectedClient}
              className="h-11 w-full rounded-xl bg-[#5265ff] text-sm font-medium text-white transition hover:bg-[#4458e6] disabled:cursor-not-allowed disabled:opacity-50"
            >
              Проверить доступ
            </button>

            {result ? (
              <div
                className={clsx(
                  "flex items-start gap-3 rounded-xl border p-4",
                  result.status === "allowed"
                    ? "border-[#bee8d2] bg-[#f0fbf5]"
                    : "border-[#f3c3d0] bg-[#fff3f6]"
                )}
              >
                {result.status === "allowed" ? (
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#2ea86a]" />
                ) : (
                  <XCircle className="mt-0.5 h-5 w-5 shrink-0 text-[#d64565]" />
                )}
                <div>
                  <p className="text-sm font-semibold text-[#1d2546]">
                    {result.status === "allowed" ? "Доступ разрешён" : "Доступ запрещён"}
                  </p>
                  <p className="mt-1 text-sm text-[#566184]">{result.reason}</p>
                </div>
              </div>
            ) : null}
          </div>
        </Card>

        <Card className="p-4">
          <p className="mb-3 text-base font-medium">Журнал проходов</p>
          <DataTable
            headers={["Время", "Клиент", "Метод", "Статус"]}
            rows={data.accessEvents.slice(0, 10).map((event) => {
              const client = data.clients.find((item) => item.id === event.clientId);
              return [
                formatDateTime(event.createdAt),
                client?.fullName ?? event.clientId,
                methodLabel[event.method],
                <Badge key={event.id} tone={event.status === "allowed" ? "success" : "danger"}>
                  {event.status === "allowed" ? "Разрешён" : "Запрещён"}
                </Badge>
              ];
            })}
          />
        </Card>
      </div>
    </div>
  );
}
