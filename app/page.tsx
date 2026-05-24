import Link from "next/link";

export default function Home() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[radial-gradient(circle_at_top,#ecf0ff,white_55%)] p-6">
      <div className="card w-full max-w-md p-8">
        <p className="text-xs uppercase tracking-[0.16em] text-[#7a84ae]">Simple Fit</p>
        <h1 className="mt-2 text-3xl font-semibold text-[#1b2242]">CRM Pilot</h1>
        <p className="mt-3 text-sm text-[#63709c]">
          Демонстрационная web-версия для сети фитнес-клубов. Роли и филиалы переключаются в верхней панели.
        </p>
        <Link
          href="/dashboard"
          className="mt-6 inline-flex h-11 w-full items-center justify-center rounded-xl bg-[#5265ff] text-sm font-medium text-white"
        >
          Войти в демо
        </Link>
      </div>
    </div>
  );
}
