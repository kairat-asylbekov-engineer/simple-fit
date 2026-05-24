import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";
import * as XLSX from "xlsx";

export type ExportSheet = {
  name: string;
  headers: string[];
  rows: string[][];
};

export type ExportTable = {
  filename: string;
  title: string;
  headers: string[];
  rows: string[][];
  extraSheets?: ExportSheet[];
};

const ROBOTO_FONT_URL =
  "https://cdn.jsdelivr.net/gh/googlefonts/roboto@main/src/hinted/Roboto-Regular.ttf";

let fontBase64Cache: string | null = null;

function triggerDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  anchor.click();
  URL.revokeObjectURL(url);
}

async function loadRobotoFont(): Promise<string> {
  if (fontBase64Cache) return fontBase64Cache;

  const response = await fetch(ROBOTO_FONT_URL);
  if (!response.ok) {
    throw new Error("Не удалось загрузить шрифт для PDF");
  }

  const buffer = await response.arrayBuffer();
  const bytes = new Uint8Array(buffer);
  let binary = "";
  for (let index = 0; index < bytes.length; index += 1) {
    binary += String.fromCharCode(bytes[index]);
  }

  fontBase64Cache = btoa(binary);
  return fontBase64Cache;
}

function applyRobotoFont(doc: jsPDF, base64: string): void {
  doc.addFileToVFS("Roboto-Regular.ttf", base64);
  doc.addFont("Roboto-Regular.ttf", "Roboto", "normal");
  doc.setFont("Roboto");
}

export function downloadXlsx(table: ExportTable): void {
  const workbook = XLSX.utils.book_new();
  const mainSheet = XLSX.utils.aoa_to_sheet([table.headers, ...table.rows]);
  XLSX.utils.book_append_sheet(workbook, mainSheet, "Данные");

  if (table.extraSheets) {
    for (const sheet of table.extraSheets) {
      const extraSheet = XLSX.utils.aoa_to_sheet([sheet.headers, ...sheet.rows]);
      XLSX.utils.book_append_sheet(workbook, extraSheet, sheet.name.slice(0, 31));
    }
  }

  const buffer = XLSX.write(workbook, { bookType: "xlsx", type: "array" });
  triggerDownload(
    new Blob([buffer], {
      type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
    }),
    `${table.filename}.xlsx`
  );
}

export function downloadPdf(table: ExportTable): void {
  void (async () => {
    const orientation = table.headers.length > 5 ? "landscape" : "portrait";
    const doc = new jsPDF({ orientation, unit: "mm", format: "a4" });

    let fontName = "helvetica";
    try {
      const base64 = await loadRobotoFont();
      applyRobotoFont(doc, base64);
      fontName = "Roboto";
    } catch {
      doc.setFont("helvetica");
    }

    doc.setFontSize(14);
    doc.text(table.title, 14, 18);

    autoTable(doc, {
      head: [table.headers],
      body: table.rows,
      startY: 24,
      styles: { font: fontName, fontSize: 9 },
      headStyles: { font: fontName, fillColor: [81, 101, 255] }
    });

    doc.save(`${table.filename}.pdf`);
  })();
}
