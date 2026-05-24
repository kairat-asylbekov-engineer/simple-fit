"use client";

import { persist, createJSONStorage } from "zustand/middleware";
import { createWithEqualityFn } from "zustand/traditional";
import { shallow } from "zustand/shallow";

import { demoSeed } from "@/data/seed";
import { checkAccessRules } from "@/lib/access-check";
import { getNextMonthlyChargeDate } from "@/lib/recurring";
import {
  AccessEvent,
  Branch,
  CatalogItemType,
  Client,
  DemoData,
  Membership,
  RecurringSubscription,
  Sale,
  TrainerProfile,
  User,
  UserRole,
  WarehouseMovement
} from "@/types/crm";

type Session = {
  selectedUserId: string;
  selectedBranchId: string;
};

type SaleInput = {
  clientId: string;
  branchId: string;
  employeeId: string;
  catalogItemId: string;
  quantity: number;
  discount: number;
  paymentMethod: "cash" | "card" | "transfer";
  enableRecurring: boolean;
  activationDeferralDays?: number;
};

type FreezeMembershipInput = {
  membershipId: string;
  days: number;
};

type UnfreezeMembershipInput = {
  membershipId: string;
};

type CreateBranchInput = {
  name: string;
  address: string;
  phone: string;
  status: "active" | "inactive";
};

type UpdateBranchInput = {
  id: string;
  name: string;
  address: string;
  phone: string;
  status: "active" | "inactive";
};

type CreateEmployeeInput = {
  name: string;
  email: string;
  role: UserRole;
  branchIds: string[];
  status: "active" | "inactive";
  specialization?: string;
  baseSalary?: number;
  commissionPercent?: number;
};

type UpdateEmployeeInput = {
  userId: string;
  name: string;
  email: string;
  role: UserRole;
  branchIds: string[];
  status: "active" | "inactive";
  specialization?: string;
  baseSalary?: number;
  commissionPercent?: number;
};

type AccessInput = {
  clientId: string;
  branchId: string;
  method: "faceId" | "card" | "qr";
};

type RecurringInput = {
  subscriptionId: string;
  status: "success" | "failed";
};

type WarehouseInput = {
  itemId: string;
  type: WarehouseMovement["type"];
  quantity: number;
  reason: string;
  fromBranchId?: string;
  toBranchId?: string;
};

type CreateClientInput = {
  fullName: string;
  phone: string;
  email: string;
  primaryBranchId: string;
  tags: string[];
};

type CreateTrainerInput = {
  name: string;
  email: string;
  branchId: string;
  specialization: string;
  baseSalary: number;
  commissionPercent: number;
};

type UpdateCatalogItemInput = {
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
};

type DemoState = {
  seed: DemoData;
  data: DemoData;
  session: Session;
  setUser: (id: string) => void;
  setBranch: (id: string) => void;
  resetDemo: () => void;
  createSale: (input: SaleInput) => { saleId: string; paymentId: string };
  checkAccess: (input: AccessInput) => { status: "allowed" | "denied"; reason: string };
  simulateRecurring: (input: RecurringInput) => {
    status: "success" | "failed";
    nextChargeDate: string;
    debtDelta: number;
  };
  moveWarehouse: (input: WarehouseInput) => void;
  createClient: (input: CreateClientInput) => Client;
  createTrainer: (input: CreateTrainerInput) => string;
  updateCatalogItem: (input: UpdateCatalogItemInput) => void;
  freezeMembership: (input: FreezeMembershipInput) => void;
  unfreezeMembership: (input: UnfreezeMembershipInput) => void;
  createBranch: (input: CreateBranchInput) => Branch;
  updateBranch: (input: UpdateBranchInput) => void;
  createEmployee: (input: CreateEmployeeInput) => string;
  updateEmployee: (input: UpdateEmployeeInput) => void;
};

const OWNER_USER_ID = "u-owner";

const cloneSeed = (): DemoData => structuredClone(demoSeed);

const normalizeDemoData = (data: Partial<DemoData> | undefined): DemoData => {
  const seed = cloneSeed();
  if (!data) return seed;

  return {
    ...seed,
    ...data,
    trainerProfiles: data.trainerProfiles ?? seed.trainerProfiles,
    trainerSchedule: data.trainerSchedule ?? seed.trainerSchedule
  };
};

const findUserOrFallback = (data: DemoData, userId: string): User =>
  data.users.find((u) => u.id === userId) ?? data.users[0];

const visibleBranchIds = (data: DemoData, userId: string): string[] => {
  const user = findUserOrFallback(data, userId);
  if (user.role === "owner" || user.role === "finance") {
    return data.branches.map((b) => b.id);
  }
  return user.branchIds;
};

const updateClientDebt = (client: Client, delta: number): Client => ({
  ...client,
  debt: Math.max(0, client.debt + delta)
});

const addDaysToDate = (dateStr: string, days: number): string => {
  const date = new Date(`${dateStr}T12:00:00`);
  date.setDate(date.getDate() + days);
  return date.toISOString().slice(0, 10);
};

const slugFromName = (name: string): string =>
  name
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9а-яё]+/gi, "-")
    .replace(/^-|-$/g, "") || "branch";

export const useDemoStore = createWithEqualityFn<DemoState>()(
  persist(
    (set, get) => ({
      seed: cloneSeed(),
      data: cloneSeed(),
      session: {
        selectedUserId: OWNER_USER_ID,
        selectedBranchId: demoSeed.branches[0].id
      },
      setUser: (id) => {
        set((state) => {
          const branches = visibleBranchIds(state.data, id);
          return {
            session: {
              selectedUserId: id,
              selectedBranchId: branches[0] ?? state.session.selectedBranchId
            }
          };
        });
      },
      setBranch: (id) => {
        set((state) => {
          const allowed = visibleBranchIds(state.data, state.session.selectedUserId);
          if (!allowed.includes(id)) {
            return state;
          }
          return { session: { ...state.session, selectedBranchId: id } };
        });
      },
      resetDemo: () => {
        set(() => ({
          seed: cloneSeed(),
          data: cloneSeed(),
          session: {
            selectedUserId: OWNER_USER_ID,
            selectedBranchId: demoSeed.branches[0].id
          }
        }));
      },
      createSale: (input) => {
        const state = get();
        const item = state.data.catalogItems.find((i) => i.id === input.catalogItemId);
        if (!item) {
          throw new Error("Номенклатура не найдена");
        }

        const subtotal = item.price * input.quantity;
        const total = Math.max(0, subtotal - input.discount);
        const nowIso = new Date().toISOString();

        const sale: Sale = {
          id: `s-${Date.now()}`,
          clientId: input.clientId,
          branchId: input.branchId,
          employeeId: input.employeeId,
          items: [
            {
              catalogItemId: item.id,
              quantity: input.quantity,
              unitPrice: item.price,
              total: subtotal
            }
          ],
          subtotal,
          discount: input.discount,
          total,
          paymentMethod: input.paymentMethod,
          status: "paid",
          createdAt: nowIso
        };

        const paymentId = `p-${Date.now()}`;

        const isMembershipLike = item.type === "membership" || item.type === "locker";
        const purchaseDate = nowIso.slice(0, 10);
        const maxDeferral = item.activationDeferralDays ?? 0;
        const deferralDays =
          maxDeferral > 0 && (input.activationDeferralDays ?? 0) > 0
            ? Math.min(input.activationDeferralDays ?? 0, maxDeferral)
            : 0;
        const activationDate = deferralDays > 0 ? addDaysToDate(purchaseDate, deferralDays) : purchaseDate;
        const durationDays = item.durationDays ?? 30;

        const membership: Membership | null = isMembershipLike
          ? {
              id: `m-${Date.now()}`,
              clientId: input.clientId,
              catalogItemId: item.id,
              branchScope: item.branchIds.length > 1 ? "network" : "single",
              purchaseDate,
              activationDate,
              endDate: addDaysToDate(activationDate, durationDays),
              status: "active",
              visitsLimit: item.visitsLimit ?? 0,
              visitsUsed: 0,
              freezeDaysAvailable: item.freezeDaysAvailable ?? 7
            }
          : null;

        const recurring: RecurringSubscription | null =
          input.enableRecurring && item.isRecurringAvailable && membership
            ? {
                id: `r-${Date.now()}`,
                clientId: input.clientId,
                targetType: item.type === "locker" ? "locker" : "membership",
                targetId: membership.id,
                amount: item.price,
                period: "monthly",
                nextChargeDate: getNextMonthlyChargeDate(nowIso.slice(0, 10)),
                status: "active",
                lastAttemptStatus: "none"
              }
            : null;

        set((prev) => {
          const updatedWarehouse =
            item.type === "product"
              ? prev.data.warehouseItems.map((warehouseItem) =>
                  warehouseItem.name === item.name && warehouseItem.branchId === input.branchId
                    ? { ...warehouseItem, currentStock: Math.max(0, warehouseItem.currentStock - input.quantity) }
                    : warehouseItem
                )
              : prev.data.warehouseItems;

          return {
            data: {
              ...prev.data,
              sales: [sale, ...prev.data.sales],
              payments: [
                {
                  id: paymentId,
                  saleId: sale.id,
                  clientId: sale.clientId,
                  amount: sale.total,
                  method: sale.paymentMethod,
                  status: "success",
                  provider: "Demo POS",
                  createdAt: nowIso
                },
                ...prev.data.payments
              ],
              memberships: membership ? [membership, ...prev.data.memberships] : prev.data.memberships,
              recurringSubscriptions: recurring
                ? [recurring, ...prev.data.recurringSubscriptions]
                : prev.data.recurringSubscriptions,
              warehouseItems: updatedWarehouse
            }
          };
        });

        return { saleId: sale.id, paymentId };
      },
      checkAccess: (input) => {
        const state = get();
        const client = state.data.clients.find((c) => c.id === input.clientId);
        const membership = state.data.memberships.find(
          (m) => m.clientId === input.clientId && m.status !== "expired"
        );
        const verdict = checkAccessRules(client, membership, input.branchId);

        const event: AccessEvent = {
          id: `a-${Date.now()}`,
          clientId: input.clientId,
          branchId: input.branchId,
          method: input.method,
          status: verdict.status,
          reason: verdict.reason,
          createdAt: new Date().toISOString()
        };

        set((prev) => ({
          data: {
            ...prev.data,
            accessEvents: [event, ...prev.data.accessEvents]
          }
        }));

        return verdict;
      },
      simulateRecurring: (input) => {
        const state = get();
        const target = state.data.recurringSubscriptions.find((sub) => sub.id === input.subscriptionId);
        if (!target) {
          throw new Error("Подписка не найдена");
        }

        const debtDelta = input.status === "failed" ? target.amount : -target.amount;
        const nextDate = getNextMonthlyChargeDate(target.nextChargeDate);

        set((prev) => ({
          data: {
            ...prev.data,
            recurringSubscriptions: prev.data.recurringSubscriptions.map((sub) =>
              sub.id === input.subscriptionId
                ? {
                    ...sub,
                    status: input.status === "failed" ? "failed" : "active",
                    lastAttemptStatus: input.status,
                    nextChargeDate: nextDate
                  }
                : sub
            ),
            clients: prev.data.clients.map((client) =>
              client.id === target.clientId ? updateClientDebt(client, debtDelta) : client
            )
          }
        }));

        return {
          status: input.status,
          nextChargeDate: nextDate,
          debtDelta
        };
      },
      moveWarehouse: (input) => {
        set((prev) => {
          const updatedItems = prev.data.warehouseItems.map((item) => {
            if (item.id !== input.itemId) {
              return item;
            }

            if (input.type === "receipt" && input.toBranchId === item.branchId) {
              return { ...item, currentStock: item.currentStock + input.quantity };
            }

            if ((input.type === "sale" || input.type === "writeoff") && input.fromBranchId === item.branchId) {
              return { ...item, currentStock: Math.max(0, item.currentStock - input.quantity) };
            }

            if (input.type === "transfer") {
              if (item.branchId === input.fromBranchId) {
                return { ...item, currentStock: Math.max(0, item.currentStock - input.quantity) };
              }
              if (item.branchId === input.toBranchId) {
                return { ...item, currentStock: item.currentStock + input.quantity };
              }
            }

            return item;
          });

          return {
            data: {
              ...prev.data,
              warehouseItems: updatedItems,
              warehouseMovements: [
                {
                  id: `wm-${Date.now()}`,
                  itemId: input.itemId,
                  type: input.type,
                  quantity: input.quantity,
                  reason: input.reason,
                  fromBranchId: input.fromBranchId,
                  toBranchId: input.toBranchId,
                  createdAt: new Date().toISOString()
                },
                ...prev.data.warehouseMovements
              ]
            }
          };
        });
      },
      createClient: (input) => {
        const timestamp = Date.now();
        const newClient: Client = {
          id: `c-${timestamp}`,
          fullName: input.fullName,
          phone: input.phone,
          email: input.email,
          birthDate: "1995-01-01",
          gender: "female",
          photoUrl: `https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=600&sig=${timestamp}`,
          category: "new",
          primaryBranchId: input.primaryBranchId,
          allowedBranchIds: [input.primaryBranchId],
          tags: input.tags,
          source: "manual",
          faceIdStatus: "not_connected",
          cardNumber: `SF-${timestamp}`,
          qrCode: `QR-${timestamp}`,
          notes: "",
          debt: 0
        };

        set((prev) => ({
          data: {
            ...prev.data,
            clients: [newClient, ...prev.data.clients]
          }
        }));

        return newClient;
      },
      createTrainer: (input) => {
        const timestamp = Date.now();
        const userId = `u-${timestamp}`;

        const newUser: User = {
          id: userId,
          name: input.name,
          email: input.email,
          role: "trainer",
          branchIds: [input.branchId],
          status: "active"
        };

        const newProfile: TrainerProfile = {
          userId,
          specialization: input.specialization,
          baseSalary: input.baseSalary,
          commissionPercent: input.commissionPercent,
          studentClientIds: []
        };

        set((prev) => ({
          data: {
            ...prev.data,
            users: [newUser, ...prev.data.users],
            trainerProfiles: [newProfile, ...(prev.data.trainerProfiles ?? [])]
          }
        }));

        return userId;
      },
      updateCatalogItem: (input) => {
        const name = input.name.trim();
        if (!name) {
          throw new Error("Название не может быть пустым");
        }
        if (input.price < 0) {
          throw new Error("Цена не может быть отрицательной");
        }
        if (input.branchIds.length === 0) {
          throw new Error("Выберите хотя бы один филиал");
        }

        set((prev) => {
          const index = prev.data.catalogItems.findIndex((item) => item.id === input.id);
          if (index === -1) {
            throw new Error("Позиция не найдена");
          }

          const existing = prev.data.catalogItems[index];
          const updated = {
            ...existing,
            name,
            price: input.price,
            branchIds: input.branchIds,
            isRecurringAvailable: input.isRecurringAvailable,
            status: input.status,
            ...(input.durationDays !== undefined ? { durationDays: input.durationDays } : {}),
            ...(input.visitsLimit !== undefined ? { visitsLimit: input.visitsLimit } : {}),
            ...(input.freezeDaysAvailable !== undefined ? { freezeDaysAvailable: input.freezeDaysAvailable } : {}),
            ...(input.activationDeferralDays !== undefined
              ? { activationDeferralDays: input.activationDeferralDays }
              : {})
          };

          const catalogItems = [...prev.data.catalogItems];
          catalogItems[index] = updated;

          return {
            data: {
              ...prev.data,
              catalogItems
            }
          };
        });
      },
      freezeMembership: (input) => {
        set((prev) => {
          const membership = prev.data.memberships.find((m) => m.id === input.membershipId);
          if (!membership || membership.status !== "active") {
            throw new Error("Абонемент недоступен для заморозки");
          }

          const catalogItem = prev.data.catalogItems.find((item) => item.id === membership.catalogItemId);
          if (!catalogItem || (catalogItem.freezeDaysAvailable ?? 0) <= 0) {
            throw new Error("Заморозка недоступна для этого абонемента");
          }

          if (input.days <= 0 || input.days > membership.freezeDaysAvailable) {
            throw new Error("Недопустимое количество дней заморозки");
          }

          const today = new Date().toISOString().slice(0, 10);

          return {
            data: {
              ...prev.data,
              memberships: prev.data.memberships.map((m) =>
                m.id === input.membershipId
                  ? {
                      ...m,
                      status: "frozen" as const,
                      freezeUntil: addDaysToDate(today, input.days - 1),
                      freezeDaysAvailable: m.freezeDaysAvailable - input.days,
                      endDate: addDaysToDate(m.endDate, input.days)
                    }
                  : m
              )
            }
          };
        });
      },
      unfreezeMembership: (input) => {
        set((prev) => ({
          data: {
            ...prev.data,
            memberships: prev.data.memberships.map((m) =>
              m.id === input.membershipId && m.status === "frozen"
                ? {
                    ...m,
                    status: "active" as const,
                    freezeUntil: undefined
                  }
                : m
            )
          }
        }));
      },
      createBranch: (input) => {
        const name = input.name.trim();
        if (!name) {
          throw new Error("Укажите название филиала");
        }

        const branch: Branch = {
          id: `b-${slugFromName(name)}-${Date.now()}`,
          name,
          address: input.address.trim(),
          phone: input.phone.trim(),
          status: input.status
        };

        set((prev) => ({
          data: {
            ...prev.data,
            branches: [...prev.data.branches, branch]
          }
        }));

        return branch;
      },
      updateBranch: (input) => {
        const name = input.name.trim();
        if (!name) {
          throw new Error("Укажите название филиала");
        }

        set((prev) => {
          const existing = prev.data.branches.find((branch) => branch.id === input.id);
          if (!existing) {
            throw new Error("Филиал не найден");
          }

          return {
            data: {
              ...prev.data,
              branches: prev.data.branches.map((branch) =>
                branch.id === input.id
                  ? {
                      ...branch,
                      name,
                      address: input.address.trim(),
                      phone: input.phone.trim(),
                      status: input.status
                    }
                  : branch
              )
            }
          };
        });
      },
      createEmployee: (input) => {
        const name = input.name.trim();
        if (!name) {
          throw new Error("Укажите ФИО сотрудника");
        }
        if (!input.email.includes("@")) {
          throw new Error("Введите корректный e-mail");
        }
        if (input.branchIds.length === 0) {
          throw new Error("Выберите хотя бы один филиал");
        }

        const timestamp = Date.now();
        const userId = `u-${timestamp}`;

        const newUser: User = {
          id: userId,
          name,
          email: input.email.trim(),
          role: input.role,
          branchIds: input.branchIds,
          status: input.status
        };

        const trainerProfile: TrainerProfile | null =
          input.role === "trainer"
            ? {
                userId,
                specialization: input.specialization?.trim() || "Общая подготовка",
                baseSalary: input.baseSalary ?? 0,
                commissionPercent: input.commissionPercent ?? 0,
                studentClientIds: []
              }
            : null;

        set((prev) => ({
          data: {
            ...prev.data,
            users: [newUser, ...prev.data.users],
            trainerProfiles: trainerProfile
              ? [trainerProfile, ...(prev.data.trainerProfiles ?? [])]
              : prev.data.trainerProfiles
          }
        }));

        return userId;
      },
      updateEmployee: (input) => {
        const name = input.name.trim();
        if (!name) {
          throw new Error("Укажите ФИО сотрудника");
        }
        if (!input.email.includes("@")) {
          throw new Error("Введите корректный e-mail");
        }
        if (input.branchIds.length === 0) {
          throw new Error("Выберите хотя бы один филиал");
        }

        set((prev) => {
          const existing = prev.data.users.find((u) => u.id === input.userId);
          if (!existing) {
            throw new Error("Сотрудник не найден");
          }
          if (existing.id === "u-owner" && input.role !== "owner") {
            throw new Error("Нельзя изменить роль владельца");
          }

          const updatedUser: User = {
            ...existing,
            name,
            email: input.email.trim(),
            role: existing.id === "u-owner" ? "owner" : input.role,
            branchIds: input.branchIds,
            status: input.status
          };

          let trainerProfiles = prev.data.trainerProfiles ?? [];

          if (updatedUser.role === "trainer") {
            const existingProfile = trainerProfiles.find((p) => p.userId === input.userId);
            const profile: TrainerProfile = {
              userId: input.userId,
              specialization: input.specialization?.trim() || existingProfile?.specialization || "Общая подготовка",
              baseSalary: input.baseSalary ?? existingProfile?.baseSalary ?? 0,
              commissionPercent: input.commissionPercent ?? existingProfile?.commissionPercent ?? 0,
              studentClientIds: existingProfile?.studentClientIds ?? []
            };

            trainerProfiles = existingProfile
              ? trainerProfiles.map((p) => (p.userId === input.userId ? profile : p))
              : [...trainerProfiles, profile];
          }

          return {
            data: {
              ...prev.data,
              users: prev.data.users.map((u) => (u.id === input.userId ? updatedUser : u)),
              trainerProfiles
            }
          };
        });
      }
    }),
    {
      name: "simple-fit-demo-store",
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({ data: state.data, session: state.session }),
      merge: (persistedState, currentState) => {
        const persisted = persistedState as Partial<Pick<DemoState, "data" | "session">>;
        return {
          ...currentState,
          ...persisted,
          data: normalizeDemoData(persisted.data),
          session: {
            ...currentState.session,
            ...persisted.session,
            selectedUserId: OWNER_USER_ID
          }
        };
      },
      onRehydrateStorage: () => (state) => {
        if (state) {
          state.data = normalizeDemoData(state.data);
          state.session.selectedUserId = OWNER_USER_ID;
        }
      }
    }
  ),
  shallow
);

export const useSessionUser = () =>
  useDemoStore((state) => state.data.users.find((u) => u.id === state.session.selectedUserId) ?? state.data.users[0]);

export const useVisibleBranches = () =>
  useDemoStore((state) => {
    const user = state.data.users.find((u) => u.id === state.session.selectedUserId) ?? state.data.users[0];
    return user.role === "owner" || user.role === "finance"
      ? state.data.branches
      : state.data.branches.filter((branch) => user.branchIds.includes(branch.id));
  });

export const useBranchScoped = <T,>(selector: (data: DemoData, branchId: string, role: UserRole) => T): T => {
  return useDemoStore((state) => {
    const user = findUserOrFallback(state.data, state.session.selectedUserId);
    return selector(state.data, state.session.selectedBranchId, user.role);
  });
};

export const findClientMembership = (data: DemoData, clientId: string): Membership | undefined =>
  data.memberships.find((membership) => membership.clientId === clientId && membership.status !== "expired");

export const formatClientType = (value: CatalogItemType): string => {
  if (value === "membership") return "Абонемент";
  if (value === "service") return "Услуга";
  if (value === "product") return "Товар";
  return "Шкафчик";
};

export const formatUserRole = (role: UserRole): string => {
  if (role === "owner") return "Владелец";
  if (role === "branchManager") return "Управляющий филиала";
  if (role === "reception") return "Ресепшен";
  if (role === "trainer") return "Тренер";
  return "Финансы";
};
