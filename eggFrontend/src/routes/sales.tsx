import { createFileRoute } from "@tanstack/react-router";
import type { FormEvent } from "react";
import { AppLayout } from "../components/AppLayout";
import { money, today, useGet, useSend } from "../lib/api";
import { auth } from "../lib/auth";

export const Route = createFileRoute("/sales")({
  component: () => <AppLayout title="Sales"><Sales /></AppLayout>,
});

function Sales() {
  const { data } = useGet("/ledger");
  const price = useGet("/settings").data?.pricePerTray;
  const send = useSend();
  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const f = Object.fromEntries(new FormData(form));
    send.mutate({ path: "/sales", method: "POST", body: { customer: f.customer, quantity: +f.quantity, unit: f.unit,
      pricePerTray: +f.price, date: f.date, paid: f.paid === "yes" } }, { onSuccess: () => form.reset() });
  };
  return (
    <>
      <form onSubmit={submit} className="card grid gap-3 sm:grid-cols-3 items-end">
        <label className="text-sm">Customer<input className="input" name="customer" required /></label>
        <label className="text-sm">Quantity<input className="input" name="quantity" type="number" min="1" required /></label>
        <label className="text-sm">Unit<select className="input" name="unit"><option value="TRAY">Tray</option><option value="EGGS">Eggs</option></select></label>
        <label className="text-sm">Price per tray<input key={price} className="input" name="price" type="number" min="1" step="any" defaultValue={price} required /></label>
        <label className="text-sm">Date<input className="input" name="date" type="date" defaultValue={today()} readOnly={auth.get()?.role !== "ADMIN"} required /></label>
        <label className="text-sm">Payment<select className="input" name="paid"><option value="yes">Paid</option><option value="no">Not paid yet</option></select></label>
        <button className="btn" disabled={send.isPending}>Save sale</button>
      </form>
      {send.error && <p className="text-sm text-red-600">{send.error.message}</p>}
      <div className="card">
        <table>
          <thead><tr><th>Date</th><th>Customer</th><th>Eggs</th><th>Total</th><th>Payment</th><th>Logged by</th><th></th></tr></thead>
          <tbody>
            {data?.sales.map((s: any) => (
              <tr key={s.id}><td>{s.date}</td><td>{s.customer}</td><td>{s.eggs}</td><td>{money(s.total)}</td>
                <td>{s.paid ? "Paid" : <button className="link" onClick={() => send.mutate({ path: `/sales/${s.id}/paid`, method: "PATCH" })}>Mark paid</button>}</td>
                <td>{s.loggedBy}</td>
                <td>{auth.get()?.role === "ADMIN" && <button className="link" onClick={() => confirm("Delete this sale?") && send.mutate({ path: `/sales/${s.id}`, method: "DELETE" })}>Delete</button>}</td></tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
