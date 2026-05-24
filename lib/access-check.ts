import { Client, Membership } from "@/types/crm";
import { formatDate } from "@/lib/date-utils";

export const checkAccessRules = (
  client: Client | undefined,
  membership: Membership | undefined,
  branchId: string
): { status: "allowed" | "denied"; reason: string } => {
  if (!client) {
    return { status: "denied", reason: "Клиент не найден" };
  }

  if (!membership || membership.status === "expired") {
    return { status: "denied", reason: "Нет активного абонемента" };
  }

  if (!client.allowedBranchIds.includes(branchId)) {
    return { status: "denied", reason: "Нет доступа к выбранному филиалу" };
  }

  if (client.debt > 0) {
    return { status: "denied", reason: "Недостаточно средств по рекурренту" };
  }

  if (membership.status === "frozen") {
    return { status: "denied", reason: "Абонемент заморожен" };
  }

  const today = new Date().toISOString().slice(0, 10);
  if (membership.activationDate > today) {
    return {
      status: "denied",
      reason: `Активация отложена до ${formatDate(membership.activationDate)}`
    };
  }

  return { status: "allowed", reason: "Активный абонемент" };
};
