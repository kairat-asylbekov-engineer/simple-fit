"use client";

import clsx from "clsx";
import { Link2, Mail, MapPin, Snowflake, Tag } from "lucide-react";
import Image from "next/image";
import { FormEvent, ReactNode, use, useMemo, useState } from "react";

import { Badge, Card, DataTable, Modal, SectionTitle } from "@/components/ui/primitives";
import { findClientMembership, formatClientType, useDemoStore } from "@/lib/demo-store";
import { formatDate, formatDateTime } from "@/lib/date-utils";
import { formatMoney } from "@/lib/money";
import { CatalogItemType, Client } from "@/types/crm";

const tabs = ["Обзор", "Финансы", "Активность"] as const;

const categoryLabel: Record<Client["category"], string> = {
  vip: "VIP",
  regular: "Постоянный",
  new: "Новый"
};

const categoryTone: Record<Client["category"], "primary" | "success" | undefined> = {
  vip: "primary",
  regular: undefined,
  new: "success"
};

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

function ClientProfileCard({
  client,
  branchName,
  onSaleClick
}: {
  client: Client;
  branchName: string;
  onSaleClick: () => void;
}) {
  return (
    <Card className="overflow-hidden p-0">
      <div className="border-b border-[#edf0ff] bg-gradient-to-r from-[#f7f8ff] via-[#f2f4ff] to-[#eef1ff] px-5 py-5">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-4">
            <Image
              src={client.photoUrl}
              alt={client.fullName}
              width={72}
              height={72}
              className="rounded-full object-cover ring-2 ring-white/80"
            />
            <div>
              <p className="text-xl font-semibold leading-tight tracking-[-0.02em] text-[#1d2546]">
                {client.fullName}
              </p>
              <p className="mt-1 text-sm text-[#8490b8]">{client.phone}</p>
            </div>
          </div>
          <Badge tone={categoryTone[client.category]}>{categoryLabel[client.category]}</Badge>
        </div>
      </div>

      <div className="grid gap-3 p-4 sm:grid-cols-2">
        <ConditionTile icon={<Mail className="h-3.5 w-3.5" />} label="E-mail" value={client.email} />
        <ConditionTile icon={<Link2 className="h-3.5 w-3.5" />} label="Источник" value={client.source} />
        <ConditionTile
          icon={<Tag className="h-3.5 w-3.5" />}
          label="Теги"
          className="sm:col-span-2"
          value={
            client.tags.length > 0 ? (
              <div className="flex flex-wrap gap-1.5">
                {client.tags.map((tag) => (
                  <span
                    key={tag}
                    className="rounded-full bg-[#e9edff] px-2.5 py-0.5 text-xs font-medium text-[#3d50e6]"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            ) : (
              "—"
            )
          }
        />
        <ConditionTile icon={<MapPin className="h-3.5 w-3.5" />} label="Филиал" value={branchName} />
      </div>

      <div className="flex flex-wrap gap-2 border-t border-[#edf0ff] px-4 py-3">
        <Badge tone={client.faceIdStatus === "connected" ? "success" : "warning"}>
          Face ID: {client.faceIdStatus === "connected" ? "подключен" : "не подключен"}
        </Badge>
        <Badge tone="primary">Карта: {client.cardNumber}</Badge>
        <Badge>QR: {client.qrCode}</Badge>
        <Badge tone={client.debt > 0 ? "danger" : "success"}>
          {client.debt > 0 ? `Долг ${formatMoney(client.debt)}` : "Без задолженности"}
        </Badge>
      </div>

      <div className="border-t border-[#edf0ff] p-4">
        <button
          onClick={onSaleClick}
          className="h-10 w-full rounded-xl bg-[#5165ff] text-sm font-medium text-white transition hover:bg-[#4458e6]"
        >
          Провести продажу
        </button>
      </div>
    </Card>
  );
}

export default function ClientDetailsPage({ params }: { params: Promise<{ id: string | string[] }> }) {
  const { id } = use(params);
  const [tab, setTab] = useState<(typeof tabs)[number]>("Обзор");
  const [isSaleOpen, setIsSaleOpen] = useState(false);
  const [isFreezeOpen, setIsFreezeOpen] = useState(false);
  const [freezeDays, setFreezeDays] = useState(1);
  const [freezeError, setFreezeError] = useState("");

  const data = useDemoStore((state) => state.data);
  const session = useDemoStore((state) => state.session);
  const createSale = useDemoStore((state) => state.createSale);
  const freezeMembership = useDemoStore((state) => state.freezeMembership);
  const unfreezeMembership = useDemoStore((state) => state.unfreezeMembership);

  const clientId = Array.isArray(id) ? id[0] : id;
  const client = data.clients.find((entry) => entry.id === clientId);
  const membership = client ? findClientMembership(data, client.id) : undefined;
  const membershipCatalog = membership
    ? data.catalogItems.find((item) => item.id === membership.catalogItemId)
    : undefined;
  const recurring = client ? data.recurringSubscriptions.find((sub) => sub.clientId === client.id) : undefined;

  const [itemId, setItemId] = useState(data.catalogItems[0]?.id ?? "");
  const [discount, setDiscount] = useState(0);
  const [paymentMethod, setPaymentMethod] = useState<"cash" | "card" | "transfer">("card");
  const [enableRecurring, setEnableRecurring] = useState(true);
  const [deferActivation, setDeferActivation] = useState(false);
  const [deferralDays, setDeferralDays] = useState(1);

  const selectedItem = useMemo(() => data.catalogItems.find((item) => item.id === itemId), [data.catalogItems, itemId]);
  const total = Math.max(0, (selectedItem?.price ?? 0) - discount);
  const today = new Date().toISOString().slice(0, 10);
  const isDeferred = membership ? membership.activationDate > today : false;
  const canFreeze =
    membership?.status === "active" &&
    (membershipCatalog?.freezeDaysAvailable ?? 0) > 0 &&
    membership.freezeDaysAvailable > 0;
  const maxDeferral = selectedItem?.activationDeferralDays ?? 0;
  const showDeferralOption =
    maxDeferral > 0 && (selectedItem?.type === "membership" || selectedItem?.type === "locker");

  if (!client) {
    return <div className="p-6 text-sm text-[#5f698f]">Клиент не найден</div>;
  }

  const branchName =
    data.branches.find((branch) => branch.id === client.primaryBranchId)?.name ?? "—";

  const clientSales = data.sales.filter((sale) => sale.clientId === client.id);

  const saleRow = (sale: (typeof clientSales)[number]) => [
    formatDateTime(sale.createdAt),
    sale.items
      .map((item) => {
        const catalog = data.catalogItems.find((entry) => entry.id === item.catalogItemId);
        return catalog?.name ?? item.catalogItemId;
      })
      .join(", "),
    formatMoney(sale.total)
  ];

  const recentSalesRows =
    clientSales.length > 0
      ? clientSales.slice(0, 6).map(saleRow)
      : [["—", "История пока пуста", "—"]];

  const allSalesRows =
    clientSales.length > 0 ? clientSales.map(saleRow) : [["—", "Нет продаж", "—"]];

  const paymentRows = data.payments
    .filter((payment) => payment.clientId === client.id)
    .map((payment) => [
      formatDateTime(payment.createdAt),
      payment.method.toUpperCase(),
      formatMoney(payment.amount)
    ]);

  const membershipRows = data.memberships
    .filter((entry) => entry.clientId === client.id)
    .map((entry) => {
      const item = data.catalogItems.find((catalog) => catalog.id === entry.catalogItemId);
      return [
        <Badge key={entry.id} tone={entry.status === "active" ? "success" : "warning"}>
          {entry.status}
        </Badge>,
        `${formatDate(entry.activationDate)} — ${formatDate(entry.endDate)}`,
        item?.name ?? "—"
      ];
    });

  const visitRows = data.accessEvents
    .filter((event) => event.clientId === client.id)
    .map((event) => [
      formatDateTime(event.createdAt),
      event.method,
      <Badge key={event.id} tone={event.status === "allowed" ? "success" : "danger"}>
        {event.status.toUpperCase()}
      </Badge>
    ]);

  const handleCreateSale = () => {
    if (!selectedItem) return;
    createSale({
      clientId: client.id,
      branchId: session.selectedBranchId,
      employeeId: session.selectedUserId,
      catalogItemId: selectedItem.id,
      quantity: 1,
      discount,
      paymentMethod,
      enableRecurring,
      activationDeferralDays: deferActivation && showDeferralOption ? deferralDays : undefined
    });
    setDiscount(0);
    setDeferActivation(false);
    setDeferralDays(1);
    setIsSaleOpen(false);
    alert("Продажа проведена успешно");
  };

  const handleFreeze = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!membership) return;

    if (freezeDays <= 0 || freezeDays > membership.freezeDaysAvailable) {
      setFreezeError(`Укажите от 1 до ${membership.freezeDaysAvailable} дней`);
      return;
    }

    try {
      freezeMembership({ membershipId: membership.id, days: freezeDays });
      setIsFreezeOpen(false);
      setFreezeDays(1);
      setFreezeError("");
    } catch (error) {
      setFreezeError(error instanceof Error ? error.message : "Не удалось заморозить абонемент");
    }
  };

  const membershipStatusBadge = () => {
    if (!membership) return null;
    if (membership.status === "frozen") {
      return <Badge tone="warning">Заморожен</Badge>;
    }
    if (isDeferred) {
      return <Badge tone="warning">Активация отложена</Badge>;
    }
    return <Badge tone="success">Активен</Badge>;
  };

  return (
    <div className="space-y-5">
      <SectionTitle title="Карточка клиента" subtitle="Продажа, рекуррент, доступ и история в одном окне" />

      <div className="grid gap-4 xl:grid-cols-[0.85fr_1.15fr]">
        <ClientProfileCard
          client={client}
          branchName={branchName}
          onSaleClick={() => setIsSaleOpen(true)}
        />

        <Card className="p-4">
          <div className="mb-4 flex flex-wrap gap-2">
            {tabs.map((entry) => (
              <button
                key={entry}
                onClick={() => setTab(entry)}
                className={`rounded-lg px-3 py-1.5 text-sm ${
                  tab === entry ? "bg-[#e9edff] text-[#3d50e6]" : "bg-[#f4f6ff] text-[#68739a]"
                }`}
              >
                {entry}
              </button>
            ))}
          </div>

          {tab === "Обзор" ? (
            <div className="space-y-4">
              <Card className="p-4">
                <div className="flex items-start justify-between gap-3">
                  <p className="text-sm font-medium text-[#273058]">Активный абонемент</p>
                  {membershipStatusBadge()}
                </div>
                {membership ? (
                  <div className="mt-2 grid gap-2 text-sm text-[#566184]">
                    {isDeferred ? (
                      <p>Активация с {formatDate(membership.activationDate)}</p>
                    ) : null}
                    <p>Окончание: {formatDate(membership.endDate)}</p>
                    <p>
                      Посещения: {membership.visitsUsed}/{membership.visitsLimit || "∞"}
                    </p>
                    <p>Дней заморозки: {membership.freezeDaysAvailable}</p>
                    {membership.status === "frozen" && membership.freezeUntil ? (
                      <p>Заморожен до {formatDate(membership.freezeUntil)}</p>
                    ) : null}
                    {recurring ? (
                      <p>
                        Рекуррент: {recurring.status} / следующее списание {formatDate(recurring.nextChargeDate)}
                      </p>
                    ) : (
                      <p>Рекуррент не подключен</p>
                    )}
                    <div className="mt-2 flex flex-wrap gap-2">
                      {canFreeze ? (
                        <button
                          type="button"
                          onClick={() => {
                            setFreezeError("");
                            setFreezeDays(1);
                            setIsFreezeOpen(true);
                          }}
                          className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#d9deff] bg-white px-3 text-sm font-medium text-[#3d50e6]"
                        >
                          <Snowflake className="h-3.5 w-3.5" />
                          Заморозить
                        </button>
                      ) : null}
                      {membership.status === "frozen" ? (
                        <button
                          type="button"
                          onClick={() => unfreezeMembership({ membershipId: membership.id })}
                          className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#5165ff] px-3 text-sm font-medium text-white"
                        >
                          Разморозить
                        </button>
                      ) : null}
                    </div>
                  </div>
                ) : (
                  <p className="mt-2 text-sm text-[#69749a]">Нет активного абонемента</p>
                )}
              </Card>
              <div>
                <p className="mb-2 text-sm font-medium text-[#273058]">Заметки</p>
                <p className="text-sm text-[#5f698f]">{client.notes || "—"}</p>
              </div>
              <DataTable headers={["Дата", "Событие", "Сумма"]} rows={recentSalesRows} />
            </div>
          ) : null}

          {tab === "Финансы" ? (
            <div className="space-y-6">
              <div>
                <p className="mb-3 text-sm font-medium text-[#273058]">Продажи</p>
                <DataTable headers={["Дата", "Состав", "Итог"]} rows={allSalesRows} />
              </div>
              <div>
                <p className="mb-3 text-sm font-medium text-[#273058]">Платежи</p>
                <DataTable
                  headers={["Дата", "Метод", "Сумма"]}
                  rows={paymentRows.length > 0 ? paymentRows : [["—", "Нет платежей", "—"]]}
                />
              </div>
            </div>
          ) : null}

          {tab === "Активность" ? (
            <div className="space-y-6">
              <div>
                <p className="mb-3 text-sm font-medium text-[#273058]">Абонементы</p>
                <DataTable
                  headers={["Статус", "Период", "Тип"]}
                  rows={membershipRows.length > 0 ? membershipRows : [["—", "Нет абонементов", "—"]]}
                />
              </div>
              <div>
                <p className="mb-3 text-sm font-medium text-[#273058]">Посещения</p>
                <DataTable
                  headers={["Дата", "Метод", "Статус"]}
                  rows={visitRows.length > 0 ? visitRows : [["—", "Нет посещений", "—"]]}
                />
              </div>
            </div>
          ) : null}
        </Card>
      </div>

      <Modal open={isSaleOpen} onClose={() => setIsSaleOpen(false)} title="Провести продажу">
        <div className="space-y-3">
          <label className="block text-sm text-[#5f698f]">
            Тип позиции
            <select
              value={selectedItem?.type ?? "membership"}
              onChange={(event) => {
                const next = data.catalogItems.find((item) => item.type === event.target.value);
                if (next) setItemId(next.id);
              }}
              className="mt-1 h-10 w-full rounded-xl border border-[#d9deff] bg-[#f8f9ff] px-3"
            >
              {(["membership", "service", "product", "locker"] as CatalogItemType[]).map((entry) => (
                <option key={entry} value={entry}>
                  {formatClientType(entry)}
                </option>
              ))}
            </select>
          </label>
          <label className="block text-sm text-[#5f698f]">
            Позиция
            <select
              value={itemId}
              onChange={(event) => setItemId(event.target.value)}
              className="mt-1 h-10 w-full rounded-xl border border-[#d9deff] bg-[#f8f9ff] px-3"
            >
              {data.catalogItems.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.name} — {formatMoney(item.price)}
                </option>
              ))}
            </select>
          </label>
          <label className="block text-sm text-[#5f698f]">
            Скидка
            <input
              type="number"
              min={0}
              value={discount}
              onChange={(event) => setDiscount(Number(event.target.value))}
              className="mt-1 h-10 w-full rounded-xl border border-[#d9deff] bg-[#f8f9ff] px-3"
            />
          </label>
          <label className="block text-sm text-[#5f698f]">
            Способ оплаты
            <select
              value={paymentMethod}
              onChange={(event) => setPaymentMethod(event.target.value as "cash" | "card" | "transfer")}
              className="mt-1 h-10 w-full rounded-xl border border-[#d9deff] bg-[#f8f9ff] px-3"
            >
              <option value="cash">Наличные</option>
              <option value="card">Карта</option>
              <option value="transfer">Перевод</option>
            </select>
          </label>
          <label className="flex items-center gap-2 text-sm text-[#5f698f]">
            <input
              type="checkbox"
              checked={enableRecurring}
              onChange={(event) => setEnableRecurring(event.target.checked)}
            />
            Подключить автопродление
          </label>
          {showDeferralOption ? (
            <div className="space-y-2 rounded-xl border border-[#e8ecff] bg-[#f8f9ff] p-3">
              <label className="flex items-center gap-2 text-sm text-[#5f698f]">
                <input
                  type="checkbox"
                  checked={deferActivation}
                  onChange={(event) => setDeferActivation(event.target.checked)}
                />
                Отложить активацию
              </label>
              {deferActivation ? (
                <label className="block text-sm text-[#5f698f]">
                  Дней до активации (1–{maxDeferral})
                  <input
                    type="number"
                    min={1}
                    max={maxDeferral}
                    value={deferralDays}
                    onChange={(event) => setDeferralDays(Number(event.target.value))}
                    className="mt-1 h-10 w-full rounded-xl border border-[#d9deff] bg-white px-3"
                  />
                </label>
              ) : null}
            </div>
          ) : null}
          <div className="rounded-xl bg-[#f2f4ff] p-3 text-sm">
            <p>Итог: {formatMoney(total)}</p>
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setIsSaleOpen(false)}
              className="h-10 flex-1 rounded-xl border border-[#d9deff] bg-white text-sm font-medium text-[#4f597f]"
            >
              Отмена
            </button>
            <button
              onClick={handleCreateSale}
              className="h-10 flex-1 rounded-xl bg-[#5165ff] text-sm font-medium text-white"
            >
              Подтвердить продажу
            </button>
          </div>
        </div>
      </Modal>

      <Modal open={isFreezeOpen} onClose={() => setIsFreezeOpen(false)} title="Заморозка абонемента">
        <form onSubmit={handleFreeze} className="space-y-3">
          <p className="text-sm text-[#5f698f]">
            Доступно дней: {membership?.freezeDaysAvailable ?? 0}
          </p>
          <label className="block text-sm text-[#5f698f]">
            Количество дней
            <input
              type="number"
              min={1}
              max={membership?.freezeDaysAvailable ?? 1}
              value={freezeDays}
              onChange={(event) => setFreezeDays(Number(event.target.value))}
              className="mt-1 h-10 w-full rounded-xl border border-[#d9deff] bg-[#f8f9ff] px-3"
            />
          </label>
          {freezeError ? <p className="text-sm text-[#d64565]">{freezeError}</p> : null}
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setIsFreezeOpen(false)}
              className="h-10 flex-1 rounded-xl border border-[#d9deff] bg-white text-sm font-medium text-[#4f597f]"
            >
              Отмена
            </button>
            <button
              type="submit"
              className="h-10 flex-1 rounded-xl bg-[#5165ff] text-sm font-medium text-white"
            >
              Заморозить
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
