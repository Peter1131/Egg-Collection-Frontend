import { createFileRoute } from "@tanstack/react-router";
import { AppLayout } from "../components/AppLayout";
import { money, today, useGet } from "../lib/api";
import { auth } from "../lib/auth";

export const Route = createFileRoute("/")({ component: Dashboard });

function Dashboard() {
  return <AppLayout title="Dashboard">{auth.get()?.role === "ADMIN" ? <Stats /> : <SoldToday />}</AppLayout>;
}

function Stats() {
  const stock = useGet("/stock").data;
  const report = useGet(`/reports/monthly?month=${today().slice(0, 7)}`);
  const t = report.data?.totals;
  const stats = [["Eggs in stock", stock?.eggs ?? 0], ["Eggs sold this month", t?.eggs ?? 0],
    ["Sales this month", money(t?.revenue)], ["Unpaid this month", money(t?.unpaid)]];
  return (
    <>
      {report.error && <p className="text-red-600">{report.error.message}</p>}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map(([label, value]) => (
          <div key={label} className="card"><div className="text-sm text-slate-500">{label}</div><div className="text-2xl font-bold">{value}</div></div>
        ))}
      </div>
    </>
  );
}

function SoldToday() {
  const sales: any[] = useGet("/ledger").data?.sales ?? [];
  return (
    <div className="card"><div className="text-sm text-slate-500">Eggs sold today</div>
      <div className="text-3xl font-bold">{sales.reduce((n, s) => n + s.eggs, 0)}</div></div>
  );
}
