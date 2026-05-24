"use client";

import clsx from "clsx";
import { useRouter } from "next/navigation";
import { ReactNode, useEffect } from "react";

export function Card({ className, children }: { className?: string; children: ReactNode }) {
  return <div className={clsx("card", className)}>{children}</div>;
}

export function SectionTitle({
  title,
  subtitle,
  action
}: {
  title: string;
  subtitle?: string;
  action?: ReactNode;
}) {
  return (
    <div className="mb-5 flex items-start justify-between gap-4">
      <div>
        <h1 className="text-[30px] font-semibold tracking-[-0.02em] text-[#1a1f35]">{title}</h1>
        {subtitle ? <p className="mt-1 text-sm text-[#6a7398]">{subtitle}</p> : null}
      </div>
      {action}
    </div>
  );
}

export function Modal({
  open,
  onClose,
  title,
  children
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
}) {
  useEffect(() => {
    if (!open) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-[#1a1f35]/40" onClick={onClose} />
      <div className="card relative max-h-[90vh] w-full max-w-lg overflow-y-auto p-5">
        <div className="mb-4 flex items-start justify-between gap-4">
          <p className="text-base font-medium text-[#1d2546]">{title}</p>
          <button
            type="button"
            onClick={onClose}
            className="text-xl leading-none text-[#6a7398] hover:text-[#1a1f35]"
            aria-label="Закрыть"
          >
            ×
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

export function Badge({
  children,
  tone = "neutral"
}: {
  children: ReactNode;
  tone?: "neutral" | "success" | "danger" | "warning" | "primary";
}) {
  const tones: Record<string, string> = {
    neutral: "bg-[#f2f4ff] text-[#5e6689] border-[#dfe4ff]",
    success: "bg-[#eaf9f1] text-[#1e8f60] border-[#bce6d2]",
    danger: "bg-[#fff0f4] text-[#be3959] border-[#f2c6d2]",
    warning: "bg-[#fff6e8] text-[#a66f18] border-[#f2dbb4]",
    primary: "bg-[#eef0ff] text-[#4758f0] border-[#ced5ff]"
  };
  return (
    <span className={clsx("inline-flex rounded-full border px-2 py-1 text-xs font-medium", tones[tone])}>
      {children}
    </span>
  );
}

export function DataTable({
  headers,
  rows,
  rowHrefs
}: {
  headers: string[];
  rows: ReactNode[][];
  rowHrefs?: (string | undefined)[];
}) {
  const router = useRouter();

  return (
    <div className="overflow-hidden rounded-[14px] border border-[#dde2ff] bg-white">
      <table className="w-full border-collapse text-left text-sm">
        <thead className="bg-[#f7f8ff] text-[#657099]">
          <tr>
            {headers.map((header) => (
              <th key={header} className="px-4 py-3 font-medium">
                {header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, index) => {
            const href = rowHrefs?.[index];
            return (
              <tr
                key={index}
                className={clsx(
                  "border-t border-[#edf0ff]",
                  href && "cursor-pointer transition-colors hover:bg-[#f4f6ff]"
                )}
                onClick={href ? () => router.push(href) : undefined}
              >
                {row.map((cell, cellIndex) => (
                  <td key={cellIndex} className="px-4 py-3 text-[#1f2644]">
                    {cell}
                  </td>
                ))}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
