"use client";

import Link from "next/link";

import { Badge, Card, DataTable, SectionTitle } from "@/components/ui/primitives";
import { useBranchScoped } from "@/lib/demo-store";

export default function EquipmentPage() {
  const scoped = useBranchScoped((data, branchId, role) => ({
    equipment:
      role === "owner" || role === "finance"
        ? data.equipment
        : data.equipment.filter((item) => item.branchId === branchId),
    branches: data.branches,
    videos: data.videoTrainings
  }));

  return (
    <div className="space-y-5">
      <SectionTitle title="Тренажеры и QR" subtitle="Связка тренажера, видео и публичной страницы после скана" />
      <Card className="p-4">
        <DataTable
          headers={["Тренажер", "Филиал", "Зона", "Видео", "QR", "Статус"]}
          rowHrefs={scoped.equipment.map((equipment) => `/equipment/${equipment.id}`)}
          rows={scoped.equipment.map((equipment) => {
            const branch = scoped.branches.find((item) => item.id === equipment.branchId);
            const video = scoped.videos.find((item) => item.id === equipment.videoTrainingId);
            return [
              <span key={equipment.id} className="font-semibold text-[#1d2546]">
                {equipment.name}
              </span>,
              branch?.name ?? equipment.branchId,
              equipment.zone,
              video?.title ?? "—",
              <Link
                key={`${equipment.id}-qr`}
                href={equipment.qrCodeUrl}
                className="text-[#4558e8]"
                onClick={(e) => e.stopPropagation()}
              >
                Открыть QR
              </Link>,
              <Badge key={`${equipment.id}-status`} tone={equipment.status === "active" ? "success" : "warning"}>
                {equipment.status}
              </Badge>
            ];
          })}
        />
      </Card>
    </div>
  );
}
