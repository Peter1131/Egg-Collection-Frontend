import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { auth } from "./auth";

const BASE = import.meta.env.VITE_API_BASE_URL || "http://localhost:8080";

export async function api<T = any>(path: string, method = "GET", body?: unknown): Promise<T> {
  const token = auth.get()?.token;
  const res = await fetch(`${BASE}/api${path}`, {
    method,
    headers: { "Content-Type": "application/json", ...(token && { Authorization: `Bearer ${token}` }) },
    body: body ? JSON.stringify(body) : undefined,
  });
  if (res.status === 401 && token) {
    auth.clear();
    window.location.href = "/login";
  }
  if (res.status === 403 && token && path !== "/auth/me") {
    const me = await api("/auth/me");
    if (me.mustChangePassword) {
      auth.set({ ...auth.get()!, mustChangePassword: true });
      window.location.href = "/change-password";
    }
  }
  const text = await res.text();
  const data = text ? JSON.parse(text) : null;
  if (!res.ok) throw new Error(data?.message || "Request failed");
  return data;
}

export const useGet = <T = any>(path: string) => useQuery({ queryKey: [path], queryFn: () => api<T>(path) });

export function useSend(done?: () => void) {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (r: { path: string; method: string; body?: unknown }) => api(r.path, r.method, r.body),
    onSuccess: () => { client.invalidateQueries(); done?.(); },
  });
}

export const money = (n = 0) => "KSh " + Math.round(n).toLocaleString("en-KE");
export const today = () => new Date().toLocaleDateString("en-CA", { timeZone: "Africa/Nairobi" });
