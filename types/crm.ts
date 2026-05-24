export type UserRole = "owner" | "branchManager" | "reception" | "trainer" | "finance";

export type Branch = {
  id: string;
  name: string;
  address: string;
  phone: string;
  status: "active" | "inactive";
};

export type User = {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  branchIds: string[];
  status: "active" | "inactive";
};

export type Client = {
  id: string;
  fullName: string;
  phone: string;
  email: string;
  birthDate: string;
  gender: "male" | "female";
  photoUrl: string;
  category: "new" | "regular" | "vip";
  primaryBranchId: string;
  allowedBranchIds: string[];
  tags: string[];
  source: string;
  faceIdStatus: "connected" | "not_connected";
  cardNumber: string;
  qrCode: string;
  notes: string;
  debt: number;
};

export type Membership = {
  id: string;
  clientId: string;
  catalogItemId: string;
  branchScope: "single" | "network";
  purchaseDate: string;
  activationDate: string;
  endDate: string;
  status: "active" | "frozen" | "expired";
  visitsLimit: number;
  visitsUsed: number;
  freezeDaysAvailable: number;
  freezeUntil?: string;
};

export type CatalogItemType = "membership" | "service" | "product" | "locker";

export type CatalogItem = {
  id: string;
  type: CatalogItemType;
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

export type SaleLine = {
  catalogItemId: string;
  quantity: number;
  unitPrice: number;
  total: number;
};

export type Sale = {
  id: string;
  clientId: string;
  branchId: string;
  employeeId: string;
  items: SaleLine[];
  subtotal: number;
  discount: number;
  total: number;
  paymentMethod: "cash" | "card" | "transfer";
  status: "paid" | "pending";
  createdAt: string;
};

export type Payment = {
  id: string;
  saleId: string;
  clientId: string;
  amount: number;
  method: "cash" | "card" | "transfer";
  status: "success" | "failed";
  provider: string;
  createdAt: string;
};

export type RecurringSubscription = {
  id: string;
  clientId: string;
  targetType: "membership" | "locker";
  targetId: string;
  amount: number;
  period: "monthly";
  nextChargeDate: string;
  status: "active" | "failed" | "paused";
  lastAttemptStatus: "success" | "failed" | "none";
};

export type AccessEvent = {
  id: string;
  clientId: string;
  branchId: string;
  method: "faceId" | "card" | "qr";
  status: "allowed" | "denied";
  reason: string;
  createdAt: string;
};

export type VideoTraining = {
  id: string;
  title: string;
  category: string;
  level: "beginner" | "intermediate" | "advanced";
  durationMinutes: number;
  description: string;
  videoUrl: string;
  status: "published" | "draft";
};

export type Equipment = {
  id: string;
  name: string;
  branchId: string;
  zone: string;
  inventoryNumber: string;
  photoUrl: string;
  videoTrainingId: string;
  qrCodeUrl: string;
  status: "active" | "inactive";
};

export type WarehouseItem = {
  id: string;
  name: string;
  category: string;
  sku: string;
  barcode: string;
  purchasePrice: number;
  salePrice: number;
  currentStock: number;
  branchId: string;
};

export type WarehouseMovement = {
  id: string;
  itemId: string;
  type: "receipt" | "sale" | "writeoff" | "transfer";
  quantity: number;
  fromBranchId?: string;
  toBranchId?: string;
  reason: string;
  createdAt: string;
};

export type TrainerProfile = {
  userId: string;
  specialization: string;
  baseSalary: number;
  commissionPercent: number;
  studentClientIds: string[];
};

export type TrainerScheduleSlot = {
  id: string;
  trainerUserId: string;
  dayOfWeek: number;
  startTime: string;
  endTime: string;
  clientId?: string;
  title: string;
};

export type DemoData = {
  branches: Branch[];
  users: User[];
  clients: Client[];
  memberships: Membership[];
  catalogItems: CatalogItem[];
  sales: Sale[];
  payments: Payment[];
  recurringSubscriptions: RecurringSubscription[];
  accessEvents: AccessEvent[];
  videoTrainings: VideoTraining[];
  equipment: Equipment[];
  warehouseItems: WarehouseItem[];
  warehouseMovements: WarehouseMovement[];
  trainerProfiles: TrainerProfile[];
  trainerSchedule: TrainerScheduleSlot[];
};
