import { DemoData, Sale, TrainerProfile } from "@/types/crm";

export const findTrainerProfile = (data: DemoData, userId: string): TrainerProfile | undefined =>
  (data.trainerProfiles ?? []).find((profile) => profile.userId === userId);

export const getTrainerPersonalSales = (data: DemoData, trainerId: string): Sale[] =>
  data.sales.filter(
    (sale) =>
      sale.employeeId === trainerId &&
      sale.items.some((line) => {
        const catalogItem = data.catalogItems.find((item) => item.id === line.catalogItemId);
        return catalogItem?.type === "service";
      })
  );

export const getTrainerCommissionTotal = (sales: Sale[], commissionPercent: number): number =>
  sales.reduce((sum, sale) => sum + (sale.total * commissionPercent) / 100, 0);

export const getTrainerMonthlyIncome = (profile: TrainerProfile, commissionTotal: number): number =>
  profile.baseSalary + commissionTotal;

export const getTrainerCompanyMargin = (personalSales: Sale[], profile: TrainerProfile): number => {
  const revenue = personalSales.reduce((sum, sale) => sum + sale.total, 0);
  const commissionTotal = getTrainerCommissionTotal(personalSales, profile.commissionPercent);
  return revenue - commissionTotal - profile.baseSalary;
};
