import { DemoData } from "@/types/crm";

export type BranchStats = {
  clientsCount: number;
  employeesCount: number;
  salesCount: number;
  revenue: number;
  accessAllowed: number;
  accessDenied: number;
  equipmentCount: number;
  warehouseStock: number;
};

export function getBranchStats(data: DemoData, branchId: string): BranchStats {
  const branchSales = data.sales.filter((sale) => sale.branchId === branchId);
  const branchAccess = data.accessEvents.filter((event) => event.branchId === branchId);

  return {
    clientsCount: data.clients.filter((client) => client.primaryBranchId === branchId).length,
    employeesCount: data.users.filter((user) => user.branchIds.includes(branchId)).length,
    salesCount: branchSales.length,
    revenue: branchSales.reduce((sum, sale) => sum + sale.total, 0),
    accessAllowed: branchAccess.filter((event) => event.status === "allowed").length,
    accessDenied: branchAccess.filter((event) => event.status === "denied").length,
    equipmentCount: data.equipment.filter((item) => item.branchId === branchId).length,
    warehouseStock: data.warehouseItems
      .filter((item) => item.branchId === branchId)
      .reduce((sum, item) => sum + item.currentStock, 0)
  };
}
