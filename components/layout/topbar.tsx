"use client";

import { useMemo } from "react";
import { Search, RotateCcw } from "lucide-react";

import { useDemoStore, useSessionUser, useVisibleBranches } from "@/lib/demo-store";

export function Topbar() {
  const user = useSessionUser();
  const branches = useVisibleBranches();
  const session = useDemoStore((state) => state.session);
  const setBranch = useDemoStore((state) => state.setBranch);
  const resetDemo = useDemoStore((state) => state.resetDemo);

  const currentBranch = useMemo(
    () => branches.find((branch) => branch.id === session.selectedBranchId) ?? branches[0],
    [branches, session.selectedBranchId]
  );

  return (
    <header className="sticky top-0 z-20 border-b border-[#dde2ff] bg-white/95 px-8 py-4 backdrop-blur">
      <div className="flex items-center gap-3">
        <div className="relative max-w-[260px] flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-[#7480ad]" size={15} />
          <input
            className="h-10 w-full rounded-xl border border-[#d8deff] bg-[#f8f9ff] pl-9 pr-3 text-sm text-[#253058] outline-none"
            placeholder="Поиск клиента, продажи, платежа"
          />
        </div>
        <select
          value={session.selectedBranchId}
          onChange={(event) => setBranch(event.target.value)}
          className="h-10 rounded-xl border border-[#d8deff] bg-[#f8f9ff] px-3 text-sm text-[#253058] outline-none"
        >
          {branches.map((branch) => (
            <option key={branch.id} value={branch.id}>
              {branch.name}
            </option>
          ))}
        </select>
        <button
          onClick={resetDemo}
          className="inline-flex h-10 items-center gap-2 rounded-xl border border-[#d8deff] bg-white px-3 text-sm text-[#2a335b] transition hover:bg-[#f4f6ff]"
        >
          <RotateCcw size={14} />
          Reset demo
        </button>
        <div className="ml-auto rounded-xl border border-[#e1e5ff] bg-[#f8f9ff] px-3 py-2 text-sm">
          <p className="font-medium text-[#1c2549]">{user.name}</p>
          <p className="text-xs text-[#6a7398]">{currentBranch?.name ?? "—"}</p>
        </div>
      </div>
    </header>
  );
}
