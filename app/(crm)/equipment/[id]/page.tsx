"use client";

import Image from "next/image";
import Link from "next/link";
import { use } from "react";

import { Card, SectionTitle } from "@/components/ui/primitives";
import { useDemoStore } from "@/lib/demo-store";

export default function EquipmentDetailsPage({ params }: { params: Promise<{ id: string | string[] }> }) {
  const { id } = use(params);
  const data = useDemoStore((state) => state.data);
  const equipmentId = Array.isArray(id) ? id[0] : id;
  const equipment = data.equipment.find((item) => item.id === equipmentId);

  if (!equipment) {
    return <div className="p-6">Тренажер не найден</div>;
  }

  const video = data.videoTrainings.find((item) => item.id === equipment.videoTrainingId);

  return (
    <div className="space-y-5">
      <SectionTitle title={equipment.name} subtitle={`${equipment.zone} · ${equipment.inventoryNumber}`} />
      <div className="grid gap-4 xl:grid-cols-[1fr_0.95fr]">
        <Card className="overflow-hidden p-0">
          <Image src={equipment.photoUrl} alt={equipment.name} width={1200} height={800} className="h-[340px] w-full object-cover" />
        </Card>
        <Card className="space-y-3 p-4 text-sm text-[#566086]">
          <p>Видео: {video?.title ?? "—"}</p>
          <p>Публичная страница после скана:</p>
          <Link href={equipment.qrCodeUrl} className="rounded-lg bg-[#eef1ff] px-3 py-2 text-[#4458e8]">
            {equipment.qrCodeUrl}
          </Link>
        </Card>
      </div>
    </div>
  );
}
