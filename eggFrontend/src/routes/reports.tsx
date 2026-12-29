import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { AppLayout } from "../components/AppLayout";
import { money, today, useGet } from "../lib/api";

export const Route = createFileRoute("/reports")({
  component: () => <AppLayout title="Monthly record"><Reports /></AppLayout>,
});

function Reports() {
  const [month, setMonth] = useState(today().slice(0, 7));
  const { data } = useGet(`/reports/monthly?month=${month}`);
  const rows: [string, any][] = data ? [...Object.entries(data.customers), ["All sales", data.totals]] : [];
  return (
    <>
      <input className="input max-w-48" type="month" value={month} onChange={(e) => e.target.value && setMonth(e.target.value)} />
      <div className="card">
        <table>
          <thead><tr><th>Customer</th><th>Eggs</th><th>Total</th><th>Paid</th><th>Unpaid</th></tr></thead>
          <tbody>
            {rows.map(([name, t]) => (
              <tr key={name}><td>{name}</td><td>{t.eggs}</td><td>{money(t.revenue)}</td><td>{money(t.paid)}</td><td>{money(t.unpaid)}</td></tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
