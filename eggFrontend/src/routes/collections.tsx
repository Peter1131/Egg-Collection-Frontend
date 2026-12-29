import { createFileRoute } from "@tanstack/react-router";
import type { FormEvent } from "react";
import { AppLayout } from "../components/AppLayout";
import { today, useGet, useSend } from "../lib/api";
import { auth } from "../lib/auth";

export const Route = createFileRoute("/collections")({
  component: () => <AppLayout title="Collections"><Collections /></AppLayout>,
});

function Collections() {
  const { data } = useGet("/ledger");
  const send = useSend();
  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const f = Object.fromEntries(new FormData(form));
    send.mutate({ path: "/collections", method: "POST", body: { date: f.date, collected: +f.collected, cracked: +f.cracked } },
      { onSuccess: () => form.reset() });
  };
  return (
    <>
      <form onSubmit={submit} className="card grid gap-3 sm:grid-cols-4 items-end">
        <label className="text-sm">Date<input className="input" name="date" type="date" defaultValue={today()} readOnly={auth.get()?.role !== "ADMIN"} required /></label>
        <label className="text-sm">Collected<input className="input" name="collected" type="number" min="0" /></label>
        <label className="text-sm">Cracked<input className="input" name="cracked" type="number" min="0" /></label>
        <button className="btn" disabled={send.isPending}>Save collection</button>
      </form>
      {send.error && <p className="text-sm text-red-600">{send.error.message}</p>}
      <div className="card">
        <table>
          <thead><tr><th>Date</th><th>Collected</th><th>Cracked</th><th>Logged by</th><th></th></tr></thead>
          <tbody>
            {data?.collections.map((c: any) => (
              <tr key={c.id}><td>{c.date}</td><td>{c.collected}</td><td>{c.cracked}</td><td>{c.loggedBy}</td>
                <td>{auth.get()?.role === "ADMIN" && <button className="link" onClick={() => confirm("Delete this entry?") && send.mutate({ path: `/collections/${c.id}`, method: "DELETE" })}>Delete</button>}</td></tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
