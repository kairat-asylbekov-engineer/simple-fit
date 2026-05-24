export const getNextMonthlyChargeDate = (fromDate: string): string => {
  const base = new Date(fromDate);
  const day = base.getDate();
  const next = new Date(base.getFullYear(), base.getMonth() + 1, 1);
  const lastDay = new Date(next.getFullYear(), next.getMonth() + 1, 0).getDate();
  next.setDate(Math.min(day, lastDay));
  return next.toISOString().slice(0, 10);
};
