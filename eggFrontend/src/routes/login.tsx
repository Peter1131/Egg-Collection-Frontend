import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { api } from "../lib/api";
import { auth } from "../lib/auth";

export const Route = createFileRoute("/login")({ component: Login });

function Login() {
  const navigate = useNavigate();
  const [error, setError] = useState("");
  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    try {
      const { token, user } = await api("/auth/login", "POST", Object.fromEntries(new FormData(e.currentTarget)));
      auth.set({ token, name: user.firstName, role: user.role, mustChangePassword: user.mustChangePassword });
      navigate({ to: user.mustChangePassword ? "/change-password" : "/" });
    } catch (err: any) { setError(err.message); }
  };
  return (
    <div className="min-h-screen md:flex">
      <div className="bg-side text-white md:w-1/2 flex items-center justify-center p-10">
        <div><h1 className="text-3xl font-bold">Egg Collection and Sales</h1><p className="mt-2 text-white/70">Stock, sales and monthly records.</p></div>
      </div>
      <form onSubmit={submit} className="m-auto w-full max-w-sm p-6 space-y-3">
        <h2 className="text-xl font-semibold">Log in</h2>
        <input className="input" name="email" type="email" placeholder="Email" required />
        <input className="input" name="password" type="password" placeholder="Password" required />
        {error && <p className="text-sm text-red-600">{error}</p>}
        <button className="btn w-full">Log in</button>
      </form>
    </div>
  );
}
