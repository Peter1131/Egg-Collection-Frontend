import { Link, Navigate, useNavigate } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import type { ReactNode } from "react";
import { api } from "../lib/api";
import { auth } from "../lib/auth";

export function AppLayout({ title, children }: { title: string; children: ReactNode }) {
  const navigate = useNavigate();
  const client = useQueryClient();
  const session = auth.get();
  if (!session) return <Navigate to="/login" />;
  if (session.mustChangePassword) return <Navigate to="/change-password" />;

  const links = [["/", "Dashboard"], ["/collections", "Collections"], ["/sales", "Sales"],
    ...(session.role === "ADMIN" ? [["/reports", "Reports"], ["/users", "Users"]] : []), ["/change-password", "Password"]];

  const logout = async () => {
    await api("/auth/logout", "POST").catch(() => {});
    auth.clear();
    client.clear();
    navigate({ to: "/login" });
  };

  return (
    <div className="min-h-screen md:flex">
      <aside className="bg-side text-white md:w-56 md:min-h-screen p-3 flex md:flex-col gap-1 overflow-x-auto">
        <div className="font-bold px-3 py-2 hidden md:block">Egg Farm</div>
        {links.map(([to, label]) => (
          <Link key={to} to={to} className="rounded-md px-3 py-2 text-sm"
            activeProps={{ className: "bg-white/15 font-medium" }}>{label}</Link>
        ))}
        <button onClick={logout} className="md:mt-auto rounded-md px-3 py-2 text-sm text-left cursor-pointer">Logout</button>
      </aside>
      <main className="flex-1 min-w-0 p-4 md:p-6 space-y-4 max-w-5xl">
        <h1 className="text-2xl font-bold">{title}</h1>
        {children}
      </main>
    </div>
  );
}
