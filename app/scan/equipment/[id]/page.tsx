"use client";

import Image from "next/image";
import Link from "next/link";
import { use } from "react";

import { useDemoStore } from "@/lib/demo-store";

export default function PublicEquipmentScanPage({ params }: { params: Promise<{ id: string | string[] }> }) {
  const { id } = use(params);
  const data = useDemoStore((state) => state.data);
  const equipmentId = Array.isArray(id) ? id[0] : id;
  const equipment = data.equipment.find((item) => item.id === equipmentId);

  if (!equipment) {
    return <div className="p-6">Тренажер не найден</div>;
  }

  const branch = data.branches.find((item) => item.id === equipment.branchId);
  const video = data.videoTrainings.find((item) => item.id === equipment.videoTrainingId);

  return (
    <div className="mx-auto min-h-screen max-w-md bg-white px-4 py-6">
      <p className="text-xs uppercase tracking-[0.14em] text-[#7a84aa]">Simple Fit</p>
      <h1 className="mt-1 text-2xl font-semibold text-[#1f2646]">{equipment.name}</h1>
      <p className="text-sm text-[#5f6a90]">
        {equipment.zone} · {branch?.name}
      </p>

      <div className="mt-4 overflow-hidden rounded-2xl border border-[#dfe4ff]">
        <Image src={equipment.photoUrl} alt={equipment.name} width={1000} height={720} className="h-[200px] w-full object-cover" />
      </div>

      <div className="mt-4 rounded-2xl border border-[#dfe4ff] bg-[#f6f8ff] p-4">
        <p className="text-sm font-medium text-[#24305a]">Видеоинструкция</p>
        {video ? (
          <iframe
            className="mt-3 aspect-video w-full rounded-xl"
            src={video.videoUrl}
            title={video.title}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          />
        ) : (
          <p className="mt-2 text-sm text-[#66729a]">Видео не найдено</p>
        )}
      </div>

      <section className="mt-4 rounded-2xl border border-[#dfe4ff] p-4">
        <h2 className="text-sm font-semibold text-[#273260]">Техника выполнения</h2>
        <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-[#5f6a90]">
          <li>Плотно прижмите спину к опоре.</li>
          <li>Контролируйте колени по траектории носков.</li>
          <li>Выдыхайте на усилии, без рывка.</li>
        </ul>
      </section>

      <section className="mt-4 rounded-2xl border border-[#ffd8de] bg-[#fff5f7] p-4">
        <h2 className="text-sm font-semibold text-[#7e2740]">Основные ошибки</h2>
        <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-[#7e4d5f]">
          <li>Сведение коленей внутрь.</li>
          <li>Рывок в нижней фазе.</li>
          <li>Отрыв таза от спинки.</li>
        </ul>
      </section>

      <div className="mt-5 space-y-2">
        <button className="h-11 w-full rounded-xl bg-[#5467ff] text-sm font-medium text-white">
          Открыть в приложении Simple Fit
        </button>
        <Link
          href="/equipment"
          className="flex h-11 items-center justify-center rounded-xl border border-[#dce2ff] text-sm text-[#4154e4]"
        >
          Вернуться к каталогу тренажеров
        </Link>
      </div>

      <p className="mt-5 text-center text-xs text-[#8a92b4]">Публичная страница, открытая по QR-коду тренажера</p>
    </div>
  );
}
