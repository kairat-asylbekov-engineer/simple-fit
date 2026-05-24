"use client";

import clsx from "clsx";
import {
  CalendarDays,
  Clock3,
  MapPin,
  RefreshCw,
  Repeat2,
  ShieldCheck,
  Snowflake,
  Users
} from "lucide-react";
import Link from "next/link";
import { ReactNode, use, useState } from "react";

import { Badge, Card, SectionTitle } from "@/components/ui/primitives";
import { formatClientType, useDemoStore } from "@/lib/demo-store";
import { formatMoney } from "@/lib/money";
import { CatalogItem, CatalogItemType } from "@/types/crm";

type DurationUnit = "days" | "months" | "years";

const DAYS_PER_MONTH = 30;
const DAYS_PER_YEAR = 365;

const showsDuration = (type: CatalogItemType) => type === "membership" || type === "locker";
const showsVisitsLimit = (type: CatalogItemType) => type === "membership";
const showsMembershipOptions = (type: CatalogItemType) => type === "membership" || type === "locker";

const durationUnitLabel: Record<DurationUnit, string> = {
  days: "Дни",
  months: "Месяцы",
  years: "Годы"
};

const durationUnitShort: Record<DurationUnit, string> = {
  days: "дн.",
  months: "мес.",
  years: "г."
};

const statusLabel = (status: "active" | "inactive") => (status === "active" ? "Активен" : "Неактивен");

const daysToDurationParts = (days: number): { value: number; unit: DurationUnit } => {
  if (days >= DAYS_PER_YEAR && days % DAYS_PER_YEAR === 0) {
    return { value: days / DAYS_PER_YEAR, unit: "years" };
  }
  if (days >= DAYS_PER_MONTH && days % DAYS_PER_MONTH === 0) {
    return { value: days / DAYS_PER_MONTH, unit: "months" };
  }
  return { value: days, unit: "days" };
};

const durationPartsToDays = (value: number, unit: DurationUnit): number => {
  if (unit === "months") return value * DAYS_PER_MONTH;
  if (unit === "years") return value * DAYS_PER_YEAR;
  return value;
};

const formatDuration = (days: number | undefined): string => {
  if (days == null) return "—";
  const { value, unit } = daysToDurationParts(days);
  return `${value} ${durationUnitShort[unit]}`;
};

const formatOptionDays = (days: number | undefined): string => {
  if (days == null || days <= 0) return "Недоступно";
  return `${days} дн.`;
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

function CatalogConditions({ item, branches }: { item: CatalogItem; branches: { id: string; name: string }[] }) {
  const branchList = item.branchIds
    .map((branchId) => branches.find((branch) => branch.id === branchId))
    .filter(Boolean) as { id: string; name: string }[];

  return (
    <Card className="overflow-hidden p-0">
      <div className="border-b border-[#edf0ff] bg-gradient-to-r from-[#f7f8ff] via-[#f2f4ff] to-[#eef1ff] px-5 py-5">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-medium uppercase tracking-wide text-[#8490b8]">Условия позиции</p>
            <p className="mt-2 text-[28px] font-semibold leading-none tracking-[-0.02em] text-[#1d2546]">
              {formatMoney(item.price)}
            </p>
          </div>
          <Badge tone="primary">{formatClientType(item.type)}</Badge>
        </div>
      </div>

      <div className="grid gap-3 p-4 sm:grid-cols-2">
        {showsDuration(item.type) ? (
          <ConditionTile
            icon={<CalendarDays className="h-3.5 w-3.5" />}
            label="Срок"
            value={formatDuration(item.durationDays)}
          />
        ) : null}
        {showsVisitsLimit(item.type) ? (
          <ConditionTile
            icon={<Users className="h-3.5 w-3.5" />}
            label="Лимит посещений"
            value={item.visitsLimit != null ? `${item.visitsLimit} посещений` : "—"}
          />
        ) : null}
        {showsMembershipOptions(item.type) ? (
          <>
            <ConditionTile
              icon={<Snowflake className="h-3.5 w-3.5" />}
              label="Заморозка"
              value={formatOptionDays(item.freezeDaysAvailable)}
            />
            <ConditionTile
              icon={<Clock3 className="h-3.5 w-3.5" />}
              label="Отсрочка активации"
              value={formatOptionDays(item.activationDeferralDays)}
            />
          </>
        ) : null}
        <ConditionTile
          icon={<Repeat2 className="h-3.5 w-3.5" />}
          label="Рекуррент"
          value={
            item.isRecurringAvailable ? (
              <Badge tone="primary">Доступен</Badge>
            ) : (
              <span className="text-[#8490b8]">Недоступен</span>
            )
          }
        />
        <ConditionTile
          icon={<ShieldCheck className="h-3.5 w-3.5" />}
          label="Статус"
          value={
            <Badge tone={item.status === "active" ? "success" : "warning"}>{statusLabel(item.status)}</Badge>
          }
        />
      </div>

      <div className="border-t border-[#edf0ff] px-5 py-4">
        <div className="mb-2.5 flex items-center gap-2 text-[#8490b8]">
          <MapPin className="h-3.5 w-3.5" />
          <span className="text-xs font-medium uppercase tracking-wide">Филиалы</span>
        </div>
        {branchList.length > 0 ? (
          <div className="flex flex-wrap gap-2">
            {branchList.map((branch) => (
              <span
                key={branch.id}
                className="rounded-full border border-[#dfe4ff] bg-white px-3 py-1 text-xs font-medium text-[#4758f0]"
              >
                {branch.name}
              </span>
            ))}
          </div>
        ) : (
          <p className="text-sm text-[#8490b8]">—</p>
        )}
      </div>
    </Card>
  );
}

type CatalogItemEditFormProps = {
  item: CatalogItem;
  branches: { id: string; name: string }[];
  onSave: (input: {
    id: string;
    name: string;
    price: number;
    durationDays?: number;
    visitsLimit?: number;
    freezeDaysAvailable?: number;
    activationDeferralDays?: number;
    branchIds: string[];
    isRecurringAvailable: boolean;
    status: "active" | "inactive";
  }) => void;
};

function FormSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="space-y-3 rounded-xl border border-[#e8ecff] bg-[#fafbff] p-3.5">
      <p className="text-xs font-medium uppercase tracking-wide text-[#8490b8]">{title}</p>
      {children}
    </div>
  );
}

function CatalogItemEditForm({ item, branches, onSave }: CatalogItemEditFormProps) {
  const initialDuration = daysToDurationParts(item.durationDays ?? 30);

  const [name, setName] = useState(item.name);
  const [price, setPrice] = useState(item.price);
  const [durationValue, setDurationValue] = useState(initialDuration.value);
  const [durationUnit, setDurationUnit] = useState<DurationUnit>(initialDuration.unit);
  const [visitsLimit, setVisitsLimit] = useState(item.visitsLimit ?? 0);
  const [freezeEnabled, setFreezeEnabled] = useState((item.freezeDaysAvailable ?? 0) > 0);
  const [freezeDays, setFreezeDays] = useState(item.freezeDaysAvailable ?? 7);
  const [deferralEnabled, setDeferralEnabled] = useState((item.activationDeferralDays ?? 0) > 0);
  const [deferralDays, setDeferralDays] = useState(item.activationDeferralDays ?? 3);
  const [branchIds, setBranchIds] = useState(item.branchIds);
  const [isRecurringAvailable, setIsRecurringAvailable] = useState(item.isRecurringAvailable);
  const [status, setStatus] = useState(item.status);
  const [formError, setFormError] = useState("");

  const toggleBranch = (branchId: string) => {
    setBranchIds((prev) =>
      prev.includes(branchId) ? prev.filter((entry) => entry !== branchId) : [...prev, branchId]
    );
  };

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    setFormError("");

    try {
      onSave({
        id: item.id,
        name,
        price,
        branchIds,
        isRecurringAvailable,
        status,
        ...(showsDuration(item.type)
          ? { durationDays: durationPartsToDays(durationValue, durationUnit) }
          : {}),
        ...(showsVisitsLimit(item.type) ? { visitsLimit } : {}),
        ...(showsMembershipOptions(item.type)
          ? {
              freezeDaysAvailable: freezeEnabled ? freezeDays : 0,
              activationDeferralDays: deferralEnabled ? deferralDays : 0
            }
          : {})
      });
      alert("Изменения сохранены");
    } catch (error) {
      setFormError(error instanceof Error ? error.message : "Ошибка сохранения");
    }
  };

  const inputClassName = "h-10 w-full rounded-xl border border-[#d8deff] bg-[#f8f9ff] px-3 text-[#1d2546]";
  const labelClassName = "block space-y-1 text-sm text-[#566086]";

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <FormSection title="Основное">
        <label className={labelClassName}>
          <span>Название</span>
          <input value={name} onChange={(event) => setName(event.target.value)} className={inputClassName} />
        </label>
        <label className={labelClassName}>
          <span>Цена</span>
          <input
            type="number"
            min={0}
            value={price}
            onChange={(event) => setPrice(Number(event.target.value))}
            className={inputClassName}
          />
        </label>
        <label className={labelClassName}>
          <span>Статус</span>
          <select
            value={status}
            onChange={(event) => setStatus(event.target.value as "active" | "inactive")}
            className={inputClassName}
          >
            <option value="active">Активен</option>
            <option value="inactive">Неактивен</option>
          </select>
        </label>
      </FormSection>

      {showsDuration(item.type) || showsVisitsLimit(item.type) ? (
        <FormSection title="Срок и посещения">
          {showsDuration(item.type) ? (
            <label className={labelClassName}>
              <span>Срок действия</span>
              <div className="grid grid-cols-[1fr_140px] gap-2">
                <input
                  type="number"
                  min={1}
                  value={durationValue}
                  onChange={(event) => setDurationValue(Number(event.target.value))}
                  className={inputClassName}
                />
                <select
                  value={durationUnit}
                  onChange={(event) => setDurationUnit(event.target.value as DurationUnit)}
                  className={inputClassName}
                >
                  <option value="days">{durationUnitLabel.days}</option>
                  <option value="months">{durationUnitLabel.months}</option>
                  <option value="years">{durationUnitLabel.years}</option>
                </select>
              </div>
              <p className="text-xs text-[#8490b8]">
                ≈ {durationPartsToDays(durationValue, durationUnit)} дн. в расчёте
              </p>
            </label>
          ) : null}
          {showsVisitsLimit(item.type) ? (
            <label className={labelClassName}>
              <span>Лимит посещений</span>
              <input
                type="number"
                min={0}
                value={visitsLimit}
                onChange={(event) => setVisitsLimit(Number(event.target.value))}
                className={inputClassName}
              />
            </label>
          ) : null}
        </FormSection>
      ) : null}

      {showsMembershipOptions(item.type) ? (
        <FormSection title="Заморозка и отсрочка">
          <div className="space-y-2">
            <label className="flex items-center gap-2 text-sm text-[#1d2546]">
              <input
                type="checkbox"
                checked={freezeEnabled}
                onChange={(event) => setFreezeEnabled(event.target.checked)}
                className="h-4 w-4 rounded border-[#d8deff]"
              />
              <Snowflake className="h-4 w-4 text-[#8490b8]" />
              Заморозка доступна
            </label>
            {freezeEnabled ? (
              <label className={labelClassName}>
                <span>Дней заморозки</span>
                <input
                  type="number"
                  min={1}
                  value={freezeDays}
                  onChange={(event) => setFreezeDays(Number(event.target.value))}
                  className={inputClassName}
                />
              </label>
            ) : null}
          </div>
          <div className="space-y-2">
            <label className="flex items-center gap-2 text-sm text-[#1d2546]">
              <input
                type="checkbox"
                checked={deferralEnabled}
                onChange={(event) => setDeferralEnabled(event.target.checked)}
                className="h-4 w-4 rounded border-[#d8deff]"
              />
              <Clock3 className="h-4 w-4 text-[#8490b8]" />
              Отсрочка активации
            </label>
            {deferralEnabled ? (
              <label className={labelClassName}>
                <span>Максимум дней отсрочки</span>
                <input
                  type="number"
                  min={1}
                  value={deferralDays}
                  onChange={(event) => setDeferralDays(Number(event.target.value))}
                  className={inputClassName}
                />
              </label>
            ) : null}
          </div>
        </FormSection>
      ) : null}

      <FormSection title="Доступ">
        <div className="space-y-2">
          <span className="text-sm text-[#566086]">Филиалы</span>
          <div className="space-y-2">
            {branches.map((branch) => (
              <label key={branch.id} className="flex items-center gap-2 text-sm text-[#1d2546]">
                <input
                  type="checkbox"
                  checked={branchIds.includes(branch.id)}
                  onChange={() => toggleBranch(branch.id)}
                  className="h-4 w-4 rounded border-[#d8deff]"
                />
                {branch.name}
              </label>
            ))}
          </div>
        </div>
        <label className="flex items-center gap-2 text-sm text-[#1d2546]">
          <input
            type="checkbox"
            checked={isRecurringAvailable}
            onChange={(event) => setIsRecurringAvailable(event.target.checked)}
            className="h-4 w-4 rounded border-[#d8deff]"
          />
          <RefreshCw className="h-4 w-4 text-[#8490b8]" />
          Рекуррент доступен
        </label>
      </FormSection>

      {formError ? <p className="text-sm text-[#be3959]">{formError}</p> : null}
      <button type="submit" className="h-10 w-full rounded-xl bg-[#5164ff] text-sm font-medium text-white">
        Сохранить изменения
      </button>
    </form>
  );
}

export default function CatalogItemDetailsPage({ params }: { params: Promise<{ id: string | string[] }> }) {
  const { id } = use(params);
  const data = useDemoStore((state) => state.data);
  const updateCatalogItem = useDemoStore((state) => state.updateCatalogItem);

  const itemId = Array.isArray(id) ? id[0] : id;
  const item = data.catalogItems.find((entry) => entry.id === itemId);

  if (!item) {
    return <div className="p-6 text-sm text-[#5f698f]">Позиция не найдена</div>;
  }

  return (
    <div className="space-y-5">
      <Link href="/catalog" className="inline-block text-sm text-[#4758f0] hover:text-[#3346d8]">
        ← К каталогу
      </Link>
      <SectionTitle title={item.name} subtitle={formatClientType(item.type)} />

      <div className="grid gap-4 xl:grid-cols-[1fr_0.95fr]">
        <CatalogConditions item={item} branches={data.branches} />

        <Card className="space-y-4 p-4">
          <p className="text-base font-medium text-[#1d2546]">Редактирование</p>
          <CatalogItemEditForm
            key={item.id}
            item={item}
            branches={data.branches}
            onSave={updateCatalogItem}
          />
        </Card>
      </div>
    </div>
  );
}
