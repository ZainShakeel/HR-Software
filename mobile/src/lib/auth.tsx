/** Who is signed in. Wraps the whole app; screens read it with useAuth(). */
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { unregisterPush } from "./push";
import { api, loadToken, saveToken, setSignedOutHandler, type User } from "./api";

interface Auth { user: User | null; ready: boolean; signIn: (email: string, password: string, code?: string) => Promise<void>; signOut: () => Promise<void>; refresh: () => Promise<void> }
const Ctx = createContext<Auth>({ user: null, ready: false, signIn: async () => {}, signOut: async () => {}, refresh: async () => {} });
export const useAuth = () => useContext(Ctx);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setSignedOutHandler(() => setUser(null));
    (async () => {
      if (await loadToken()) { try { setUser(await api<User>("me")); } catch { /* token no longer valid, or offline: show sign-in */ } }
      setReady(true);
    })();
    return () => setSignedOutHandler(null);
  }, []);

  const signIn = useCallback(async (email: string, password: string, code?: string) => {
    const r = await api<{ token: string; user: User }>("auth/login", { body: { email, password, ...(code ? { code } : {}) } });
    await saveToken(r.token);
    setUser(r.user);
  }, []);
  const signOut = useCallback(async () => { await unregisterPush(); await saveToken(null); setUser(null); }, []);
  const refresh = useCallback(async () => { setUser(await api<User>("me")); }, []);

  const value = useMemo(() => ({ user, ready, signIn, signOut, refresh }), [user, ready, signIn, signOut, refresh]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
