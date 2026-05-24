import { DemoData } from "@/types/crm";

export const demoSeed: DemoData = {
  branches: [
    {
      id: "b-asia-mall",
      name: "Simple Fit Азия Молл",
      address: "пр. Чуй 155, Бишкек",
      phone: "+996 700 111 001",
      status: "active"
    },
    {
      id: "b-moskovskaya",
      name: "Simple Fit Московская",
      address: "ул. Московская 164, Бишкек",
      phone: "+996 700 111 002",
      status: "active"
    },
    {
      id: "b-jal",
      name: "Simple Fit Джал",
      address: "мкр. Джал-23, Бишкек",
      phone: "+996 700 111 003",
      status: "active"
    }
  ],
  users: [
    {
      id: "u-owner",
      name: "Айбек Токтоматов",
      email: "owner@simplefit.kg",
      role: "owner",
      branchIds: ["b-asia-mall", "b-moskovskaya", "b-jal"],
      status: "active"
    },
    {
      id: "u-manager-asia",
      name: "Эльмира Осмонова",
      email: "manager.asia@simplefit.kg",
      role: "branchManager",
      branchIds: ["b-asia-mall"],
      status: "active"
    },
    {
      id: "u-reception-asia",
      name: "Мария Ким",
      email: "reception.asia@simplefit.kg",
      role: "reception",
      branchIds: ["b-asia-mall"],
      status: "active"
    },
    {
      id: "u-finance",
      name: "Алина Садыкова",
      email: "finance@simplefit.kg",
      role: "finance",
      branchIds: ["b-asia-mall", "b-moskovskaya", "b-jal"],
      status: "active"
    },
    {
      id: "u-trainer",
      name: "Руслан Ибраев",
      email: "trainer@simplefit.kg",
      role: "trainer",
      branchIds: ["b-moskovskaya"],
      status: "active"
    }
  ],
  clients: [
    {
      id: "c-001",
      fullName: "Каныкей Абдиева",
      phone: "+996 555 111 222",
      email: "k.abdieva@gmail.com",
      birthDate: "1995-03-02",
      gender: "female",
      photoUrl: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=600",
      category: "vip",
      primaryBranchId: "b-asia-mall",
      allowedBranchIds: ["b-asia-mall", "b-moskovskaya"],
      tags: ["продление", "персональные"],
      source: "Instagram",
      faceIdStatus: "connected",
      cardNumber: "SF-1001",
      qrCode: "QR-1001",
      notes: "Предпочитает утренние тренировки",
      debt: 0
    },
    {
      id: "c-002",
      fullName: "Нурбек Исмаилов",
      phone: "+996 700 987 654",
      email: "n.is@mail.ru",
      birthDate: "1991-09-14",
      gender: "male",
      photoUrl: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=600",
      category: "regular",
      primaryBranchId: "b-moskovskaya",
      allowedBranchIds: ["b-moskovskaya"],
      tags: ["кроссфит"],
      source: "Рекомендация",
      faceIdStatus: "connected",
      cardNumber: "SF-1002",
      qrCode: "QR-1002",
      notes: "Нужен контроль техники приседаний",
      debt: 1500
    },
    {
      id: "c-003",
      fullName: "Айжан Рысбаева",
      phone: "+996 777 111 333",
      email: "ai.zhan@gmail.com",
      birthDate: "2000-01-11",
      gender: "female",
      photoUrl: "https://images.unsplash.com/photo-1487412720507-e7ab37603c6f?w=600",
      category: "new",
      primaryBranchId: "b-jal",
      allowedBranchIds: ["b-jal"],
      tags: ["новый"],
      source: "Сайт",
      faceIdStatus: "not_connected",
      cardNumber: "SF-1003",
      qrCode: "QR-1003",
      notes: "Нужна адаптация программы",
      debt: 0
    }
  ],
  memberships: [
    {
      id: "m-001",
      clientId: "c-001",
      catalogItemId: "cat-m1",
      branchScope: "network",
      purchaseDate: "2026-05-01",
      activationDate: "2026-05-01",
      endDate: "2026-06-01",
      status: "active",
      visitsLimit: 30,
      visitsUsed: 18,
      freezeDaysAvailable: 10
    },
    {
      id: "m-002",
      clientId: "c-002",
      catalogItemId: "cat-m2",
      branchScope: "single",
      purchaseDate: "2026-04-12",
      activationDate: "2026-04-12",
      endDate: "2026-05-31",
      status: "active",
      visitsLimit: 12,
      visitsUsed: 10,
      freezeDaysAvailable: 4
    }
  ],
  catalogItems: [
    {
      id: "cat-m1",
      type: "membership",
      name: "Безлимит сеть 30 дней",
      price: 5500,
      durationDays: 30,
      visitsLimit: 30,
      freezeDaysAvailable: 10,
      activationDeferralDays: 7,
      branchIds: ["b-asia-mall", "b-moskovskaya", "b-jal"],
      isRecurringAvailable: true,
      status: "active"
    },
    {
      id: "cat-m2",
      type: "membership",
      name: "12 посещений 30 дней",
      price: 3900,
      durationDays: 30,
      visitsLimit: 12,
      freezeDaysAvailable: 7,
      activationDeferralDays: 3,
      branchIds: ["b-moskovskaya", "b-jal"],
      isRecurringAvailable: true,
      status: "active"
    },
    {
      id: "cat-s1",
      type: "service",
      name: "Персональная тренировка",
      price: 1200,
      branchIds: ["b-asia-mall", "b-moskovskaya"],
      isRecurringAvailable: false,
      status: "active"
    },
    {
      id: "cat-p1",
      type: "product",
      name: "Протеиновый батончик",
      price: 180,
      branchIds: ["b-asia-mall", "b-moskovskaya", "b-jal"],
      isRecurringAvailable: false,
      status: "active"
    },
    {
      id: "cat-l1",
      type: "locker",
      name: "Аренда шкафчика (месяц)",
      price: 900,
      durationDays: 30,
      freezeDaysAvailable: 5,
      activationDeferralDays: 0,
      branchIds: ["b-asia-mall", "b-moskovskaya", "b-jal"],
      isRecurringAvailable: true,
      status: "active"
    }
  ],
  sales: [
    {
      id: "s-001",
      clientId: "c-001",
      branchId: "b-asia-mall",
      employeeId: "u-reception-asia",
      items: [{ catalogItemId: "cat-m1", quantity: 1, unitPrice: 5500, total: 5500 }],
      subtotal: 5500,
      discount: 500,
      total: 5000,
      paymentMethod: "card",
      status: "paid",
      createdAt: "2026-05-01T09:10:00.000Z"
    },
    {
      id: "s-002",
      clientId: "c-002",
      branchId: "b-moskovskaya",
      employeeId: "u-manager-asia",
      items: [{ catalogItemId: "cat-m2", quantity: 1, unitPrice: 3900, total: 3900 }],
      subtotal: 3900,
      discount: 0,
      total: 3900,
      paymentMethod: "transfer",
      status: "paid",
      createdAt: "2026-04-12T13:20:00.000Z"
    },
    {
      id: "s-003",
      clientId: "c-002",
      branchId: "b-moskovskaya",
      employeeId: "u-trainer",
      items: [{ catalogItemId: "cat-s1", quantity: 1, unitPrice: 1200, total: 1200 }],
      subtotal: 1200,
      discount: 0,
      total: 1200,
      paymentMethod: "card",
      status: "paid",
      createdAt: "2026-05-10T10:00:00.000Z"
    },
    {
      id: "s-004",
      clientId: "c-003",
      branchId: "b-moskovskaya",
      employeeId: "u-trainer",
      items: [{ catalogItemId: "cat-s1", quantity: 2, unitPrice: 1200, total: 2400 }],
      subtotal: 2400,
      discount: 200,
      total: 2200,
      paymentMethod: "cash",
      status: "paid",
      createdAt: "2026-05-15T14:30:00.000Z"
    },
    {
      id: "s-005",
      clientId: "c-002",
      branchId: "b-moskovskaya",
      employeeId: "u-trainer",
      items: [{ catalogItemId: "cat-s1", quantity: 5, unitPrice: 1200, total: 6000 }],
      subtotal: 6000,
      discount: 600,
      total: 5400,
      paymentMethod: "transfer",
      status: "paid",
      createdAt: "2026-05-20T09:00:00.000Z"
    }
  ],
  payments: [
    {
      id: "p-001",
      saleId: "s-001",
      clientId: "c-001",
      amount: 5000,
      method: "card",
      status: "success",
      provider: "Demo POS",
      createdAt: "2026-05-01T09:12:00.000Z"
    },
    {
      id: "p-002",
      saleId: "s-002",
      clientId: "c-002",
      amount: 3900,
      method: "transfer",
      status: "success",
      provider: "Demo POS",
      createdAt: "2026-04-12T13:25:00.000Z"
    }
  ],
  recurringSubscriptions: [
    {
      id: "r-001",
      clientId: "c-001",
      targetType: "membership",
      targetId: "m-001",
      amount: 5500,
      period: "monthly",
      nextChargeDate: "2026-06-01",
      status: "active",
      lastAttemptStatus: "success"
    },
    {
      id: "r-002",
      clientId: "c-002",
      targetType: "membership",
      targetId: "m-002",
      amount: 3900,
      period: "monthly",
      nextChargeDate: "2026-05-31",
      status: "failed",
      lastAttemptStatus: "failed"
    }
  ],
  accessEvents: [
    {
      id: "a-001",
      clientId: "c-001",
      branchId: "b-asia-mall",
      method: "faceId",
      status: "allowed",
      reason: "Активный абонемент",
      createdAt: "2026-05-22T07:11:00.000Z"
    },
    {
      id: "a-002",
      clientId: "c-002",
      branchId: "b-moskovskaya",
      method: "card",
      status: "denied",
      reason: "Недостаточно средств по рекурренту",
      createdAt: "2026-05-23T19:03:00.000Z"
    }
  ],
  videoTrainings: [
    {
      id: "v-001",
      title: "Жим ногами: базовая техника",
      category: "Ноги",
      level: "beginner",
      durationMinutes: 6,
      description: "Контроль колена, дыхание, полный диапазон движения.",
      videoUrl: "https://www.youtube.com/embed/2SHsk9AzdjA",
      status: "published"
    },
    {
      id: "v-002",
      title: "Тяга верхнего блока",
      category: "Спина",
      level: "intermediate",
      durationMinutes: 8,
      description: "Фокус на лопатках и осанке, без рывков.",
      videoUrl: "https://www.youtube.com/embed/CAwf7n6Luuc",
      status: "published"
    }
  ],
  equipment: [
    {
      id: "e-001",
      name: "Жим ногами",
      branchId: "b-asia-mall",
      zone: "Силовая зона",
      inventoryNumber: "EQ-241",
      photoUrl: "https://images.unsplash.com/photo-1549476464-37392f717541?w=1000",
      videoTrainingId: "v-001",
      qrCodeUrl: "/scan/equipment/e-001",
      status: "active"
    },
    {
      id: "e-002",
      name: "Тяга верхнего блока",
      branchId: "b-moskovskaya",
      zone: "Функциональная зона",
      inventoryNumber: "EQ-198",
      photoUrl: "https://images.unsplash.com/photo-1593079831268-3381b0db4a77?w=1000",
      videoTrainingId: "v-002",
      qrCodeUrl: "/scan/equipment/e-002",
      status: "active"
    }
  ],
  warehouseItems: [
    {
      id: "w-001",
      name: "Протеиновый батончик",
      category: "Питание",
      sku: "SF-BAR-01",
      barcode: "482001001",
      purchasePrice: 120,
      salePrice: 180,
      currentStock: 68,
      branchId: "b-asia-mall"
    },
    {
      id: "w-002",
      name: "Изотоник 0.5",
      category: "Напитки",
      sku: "SF-ISO-05",
      barcode: "482001002",
      purchasePrice: 85,
      salePrice: 140,
      currentStock: 47,
      branchId: "b-moskovskaya"
    }
  ],
  warehouseMovements: [
    {
      id: "wm-001",
      itemId: "w-001",
      type: "receipt",
      quantity: 40,
      toBranchId: "b-asia-mall",
      reason: "Поставка май",
      createdAt: "2026-05-05T10:00:00.000Z"
    },
    {
      id: "wm-002",
      itemId: "w-002",
      type: "sale",
      quantity: 12,
      fromBranchId: "b-moskovskaya",
      reason: "Продажи за смену",
      createdAt: "2026-05-22T20:00:00.000Z"
    }
  ],
  trainerProfiles: [
    {
      userId: "u-trainer",
      specialization: "Силовой/Функциональный",
      baseSalary: 45000,
      commissionPercent: 25,
      studentClientIds: ["c-002", "c-003"]
    }
  ],
  trainerSchedule: [
    {
      id: "ts-001",
      trainerUserId: "u-trainer",
      dayOfWeek: 1,
      startTime: "10:00",
      endTime: "11:00",
      clientId: "c-002",
      title: "Персональная"
    },
    {
      id: "ts-002",
      trainerUserId: "u-trainer",
      dayOfWeek: 2,
      startTime: "16:00",
      endTime: "17:00",
      clientId: "c-003",
      title: "Персональная"
    },
    {
      id: "ts-003",
      trainerUserId: "u-trainer",
      dayOfWeek: 3,
      startTime: "14:00",
      endTime: "15:00",
      clientId: "c-002",
      title: "Персональная"
    },
    {
      id: "ts-004",
      trainerUserId: "u-trainer",
      dayOfWeek: 4,
      startTime: "12:00",
      endTime: "13:00",
      title: "Свободное окно"
    },
    {
      id: "ts-005",
      trainerUserId: "u-trainer",
      dayOfWeek: 5,
      startTime: "10:00",
      endTime: "11:00",
      clientId: "c-003",
      title: "Персональная"
    },
    {
      id: "ts-006",
      trainerUserId: "u-trainer",
      dayOfWeek: 6,
      startTime: "11:00",
      endTime: "12:00",
      title: "Свободное окно"
    }
  ]
};
