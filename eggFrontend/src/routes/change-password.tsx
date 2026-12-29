import { createFileRoute, Navigate, useNavigate } from "@tanstack/react-router";
import type { FormEvent } from "react";
import { useSend } from "../lib/api";
import { auth } from "../lib/auth";

export const Route = createFileRoute("/change-password")({ component: ChangePassword });

function ChangePassword() {
  const navigate = useNavigate();
  const send = useSend();
  const session = auth.get();
  if (!session) return <Navigate to="/login" />;
  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    send.mutate({ path: "/auth/change-password", method: "POST", body: Object.fromEntries(new FormData(e.currentTarget)) },
      { onSuccess: () => { auth.set({ ...session, mustChangePassword: false }); navigate({ to: "/" }); } });
  };
  return (
    <form onSubmit={submit} className="card max-w-sm mx-auto mt-16 space-y-3">
      <h1 className="text-xl font-semibold">Change password</h1>
      <input className="input" name="oldPassword" type="password" placeholder="Current password" required />
      <input className="input" name="newPassword" type="password" placeholder="New password" minLength={8} required />
      <input className="input" name="confirmNewPassword" type="password" placeholder="Confirm new password" minLength={8} required />
      {send.error && <p className="text-sm text-red-600">{send.error.message}</p>}
      <button className="btn w-full">Save password</button>
      {!session.mustChangePassword && <button type="button" className="link" onClick={() => navigate({ to: "/" })}>Back</button>}
    </form>
  );
}
