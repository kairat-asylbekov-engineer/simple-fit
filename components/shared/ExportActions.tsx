"use client";

import { FileSpreadsheet, FileText } from "lucide-react";

import { downloadPdf, downloadXlsx, ExportTable } from "@/lib/export-table";

export function ExportActions({ table }: { table: ExportTable }) {
  return (
    <div className="flex items-center gap-2">
      <button
        type="button"
        onClick={() => downloadXlsx(table)}
        className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-[#d9deff] bg-white px-3 text-sm font-medium text-[#4758f0] transition hover:border-[#ced5ff] hover:bg-[#f8f9ff]"
      >
        <FileSpreadsheet className="h-4 w-4" />
        Excel
      </button>
      <button
        type="button"
        onClick={() => downloadPdf(table)}
        className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-[#d9deff] bg-white px-3 text-sm font-medium text-[#4758f0] transition hover:border-[#ced5ff] hover:bg-[#f8f9ff]"
      >
        <FileText className="h-4 w-4" />
        PDF
      </button>
    </div>
  );
}
