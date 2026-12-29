export type Session = { token: string; name: string; role: "ADMIN" | "WORKER"; mustChangePassword: boolean };
const KEY = "egg_session";

export const auth = {
  get: (): Session | null => JSON.parse(localStorage.getItem(KEY) || "null"),
  set: (s: Session) => localStorage.setItem(KEY, JSON.stringify(s)),
  clear: () => localStorage.removeItem(KEY),
};
