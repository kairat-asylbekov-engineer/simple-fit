"use client";

import Link from "next/link";

import { Badge, Card, DataTable, SectionTitle } from "@/components/ui/primitives";
import { useDemoStore } from "@/lib/demo-store";

export default function VideosPage() {
  const data = useDemoStore((state) => state.data);

  return (
    <div className="space-y-5">
      <SectionTitle title="Видеотренировки" subtitle="Категории, уровень сложности и публикация" />
      <Card className="p-4">
        <DataTable
          headers={["Название", "Категория", "Уровень", "Длительность", "Статус", "Связанный тренажер"]}
          rowHrefs={data.videoTrainings.map((video) => {
            const equipment = data.equipment.find((item) => item.videoTrainingId === video.id);
            return equipment ? `/equipment/${equipment.id}` : undefined;
          })}
          rows={data.videoTrainings.map((video) => {
            const equipment = data.equipment.find((item) => item.videoTrainingId === video.id);
            return [
              video.title,
              video.category,
              video.level,
              `${video.durationMinutes} мин`,
              <Badge key={video.id} tone={video.status === "published" ? "success" : "warning"}>
                {video.status}
              </Badge>,
              equipment ? (
                <Link
                  key={`${video.id}-link`}
                  href={`/equipment/${equipment.id}`}
                  className="text-[#475ae8]"
                  onClick={(e) => e.stopPropagation()}
                >
                  {equipment.name}
                </Link>
              ) : (
                "—"
              )
            ];
          })}
        />
      </Card>
    </div>
  );
}
