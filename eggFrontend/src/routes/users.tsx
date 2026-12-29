import { createFileRoute } from "@tanstack/react-router";
import type { FormEvent } from "react";
import { AppLayout } from "../components/AppLayout";
import { useGet, useSend } from "../lib/api";

export const Route = createFileRoute("/users")({
  component: () => <AppLayout title="Users"><Users /></AppLayout>,
});

function Users() {
  const send = useSend();
  const { data } = useGet("/users");
  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    send.mutate({ path: "/users", method: "POST", body: Object.fromEntries(new FormData(form)) }, { onSuccess: () => form.reset() });
  };
  const reset = (id: number) => {
    const newPassword = prompt("Temporary password (8 characters or more)");
    if (newPassword) send.mutate({ path: `/users/${id}/password`, method: "PATCH", body: { newPassword } });
  };
  return (
    <>
      <form onSubmit={submit} className="card grid gap-3 sm:grid-cols-3">
        <input className="input" name="firstName" placeholder="First name" required />
        <input className="input" name="lastName" placeholder="Last name" required />
        <input className="input" name="email" type="email" placeholder="Email" required />
        <input className="input" name="phoneNumber" placeholder="Phone number" required />
        <select className="input" name="role"><option value="WORKER">Worker</option><option value="ADMIN">Admin</option></select>
        <input className="input" name="password" type="password" placeholder="Temporary password" minLength={8} required />
        <button className="btn">Add user</button>
      </form>
      {send.error && <p className="text-sm text-red-600">{send.error.message}</p>}
      <div className="card">
        <table>
          <thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Status</th><th></th></tr></thead>
          <tbody>
            {data?.map((u: any) => (
              <tr key={u.id}><td>{u.firstName} {u.lastName}</td><td>{u.email}</td><td>{u.role}</td><td>{u.active ? "Active" : "Inactive"}</td>
                <td className="space-x-3"><button className="link" onClick={() => reset(u.id)}>Reset password</button>
                  <button className="link" onClick={() => send.mutate({ path: `/users/${u.id}/active`, method: "PATCH" })}>{u.active ? "Deactivate" : "Activate"}</button></td></tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
