"use client";

import clsx from "clsx";
import { useMemo } from "react";

import { TrainerScheduleSlot } from "@/types/crm";

const DAY_LABELS = ["Пн", "Вт", "Ср", "Чт", "Пт", "Сб", "Вс"] as const;

const HOUR_START = 8;
const HOUR_END = 20;
const HOUR_COUNT = HOUR_END - HOUR_START;
const ROW_HEIGHT_PX = 52;

function parseHour(time: string): number {
  return Number.parseInt(time.split(":")[0] ?? "0", 10);
}

function getMondayOfWeek(date: Date): Date {
  const monday = new Date(date);
  const day = monday.getDay();
  const diff = day === 0 ? -6 : 1 - day;
  monday.setDate(monday.getDate() + diff);
  monday.setHours(0, 0, 0, 0);
  return monday;
}

function formatDayHeader(date: Date, dayLabel: string): string {
  const datePart = new Intl.DateTimeFormat("ru-RU", {
    day: "numeric",
    month: "short"
  }).format(date);
  return `${dayLabel} ${datePart}`;
}

function formatHourLabel(hour: number): string {
  return `${String(hour).padStart(2, "0")}:00`;
}

type CalendarSlotBlockProps = {
  slot: TrainerScheduleSlot;
  clientName?: string;
  gridRowStart: number;
  gridColumn: number;
  rowSpan: number;
};

function CalendarSlotBlock({ slot, clientName, gridRowStart, gridColumn, rowSpan }: CalendarSlotBlockProps) {
  const isFree = !slot.clientId;

  return (
    <div
      className={clsx(
        "z-10 mx-0.5 flex flex-col justify-center overflow-hidden rounded-lg border px-2 py-1 text-[11px] leading-tight",
        isFree
          ? "border-dashed border-[#cfd6f5] bg-white/90 text-[#8490b8]"
          : "border-[#ced5ff] bg-[#eef0ff] text-[#1d2546]"
      )}
      style={{
        gridRow: `${gridRowStart} / span ${rowSpan}`,
        gridColumn,
        minHeight: rowSpan * ROW_HEIGHT_PX - 4
      }}
    >
      <p className="font-medium">
        {slot.startTime}–{slot.endTime}
      </p>
      <p className="mt-0.5 truncate">{slot.title}</p>
      <p className={clsx("mt-0.5 truncate", isFree && "text-[#b0b8d4]")}>{clientName ?? "Свободно"}</p>
    </div>
  );
}

export function TrainerWeeklyCalendar({
  slots,
  getClientName
}: {
  slots: TrainerScheduleSlot[];
  getClientName: (clientId: string) => string | undefined;
}) {
  const weekDates = useMemo(() => {
    const monday = getMondayOfWeek(new Date());
    return DAY_LABELS.map((_, index) => {
      const date = new Date(monday);
      date.setDate(monday.getDate() + index);
      return date;
    });
  }, []);

  const hours = useMemo(
    () => Array.from({ length: HOUR_COUNT }, (_, index) => HOUR_START + index),
    []
  );

  const slotBlocks = useMemo(
    () =>
      slots.map((slot) => {
        const startHour = parseHour(slot.startTime);
        const endHour = parseHour(slot.endTime);
        const gridRowStart = startHour - HOUR_START + 2;
        const rowSpan = Math.max(endHour - startHour, 1);

        return {
          slot,
          gridRowStart,
          gridColumn: slot.dayOfWeek + 1,
          rowSpan,
          clientName: slot.clientId ? getClientName(slot.clientId) : undefined
        };
      }),
    [slots, getClientName]
  );

  return (
    <div className="overflow-x-auto">
      <div className="min-w-[720px]">
        <div
          className="mb-1 grid gap-px"
          style={{ gridTemplateColumns: `56px repeat(7, minmax(0, 1fr))` }}
        >
          <div />
          {weekDates.map((date, index) => (
            <div
              key={DAY_LABELS[index]}
              className="px-1 py-2 text-center text-xs font-semibold text-[#1d2546]"
            >
              {formatDayHeader(date, DAY_LABELS[index])}
            </div>
          ))}
        </div>

        <div className="max-h-[640px] overflow-y-auto rounded-xl border border-[#e8ecff]">
          <div
            className="grid gap-px bg-[#e8ecff]"
            style={{
              gridTemplateColumns: `56px repeat(7, minmax(0, 1fr))`,
              gridTemplateRows: `repeat(${HOUR_COUNT}, ${ROW_HEIGHT_PX}px)`
            }}
          >
            {hours.map((hour, rowIndex) => (
              <div
                key={`time-${hour}`}
                className="flex items-start justify-end bg-[#fafbff] px-2 pt-1.5 text-[11px] text-[#8490b8]"
                style={{ gridRow: rowIndex + 1, gridColumn: 1 }}
              >
                {formatHourLabel(hour)}
              </div>
            ))}

            {hours.map((hour, rowIndex) =>
              DAY_LABELS.map((_, dayIndex) => (
                <div
                  key={`cell-${dayIndex}-${hour}`}
                  className="bg-[#fafbff]"
                  style={{ gridRow: rowIndex + 1, gridColumn: dayIndex + 2 }}
                />
              ))
            )}

            {slotBlocks.map(({ slot, gridRowStart, gridColumn, rowSpan, clientName }) => (
              <CalendarSlotBlock
                key={slot.id}
                slot={slot}
                clientName={clientName}
                gridRowStart={gridRowStart}
                gridColumn={gridColumn}
                rowSpan={rowSpan}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
