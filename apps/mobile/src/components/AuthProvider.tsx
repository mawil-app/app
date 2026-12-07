import type { Session, User } from "@supabase/supabase-js";
import type { Usage } from "@mawil/shared";
import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import { AppState } from "react-native";
import { getSupabase } from "../lib/supabase";

export interface Profile {
  id: string;
  email: string | null;
  full_name: string;
  account_type: "individual" | "professional";
  usage: Usage | null;
  goals: string[];
  personalized_at: string | null;
  suspended: boolean;
}

interface AuthState {
  ready: boolean;
  user: User | null;
  profile: Profile | null;
  refresh: () => Promise<void>;
  signOut: () => Promise<void>;
}

const Ctx = createContext<AuthState>({ ready: false, user: null, profile: null, refresh: async () => {}, signOut: async () => {} });
export const useAuth = () => useContext(Ctx);

export default function AuthProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);

  const load = useCallback(async (session: Session | null) => {
    setUser(session?.user ?? null);
    if (!session?.user) {
      setProfile(null);
      return;
    }
    const db = await getSupabase();
    const { data } = await db!
      .from("profiles")
      .select("id,email,full_name,account_type,usage,goals,personalized_at,suspended")
      .eq("id", session.user.id)
      .maybeSingle();
    setProfile((data as Profile | null) ?? null);
  }, []);

  useEffect(() => {
    let unsub: (() => void) | undefined;
    getSupabase().then(async (db) => {
      if (!db) return setReady(true);
      const { data } = await db.auth.getSession();
      await load(data.session);
      setReady(true);
      const { data: sub } = db.auth.onAuthStateChange((_e, s) => void load(s));
      unsub = () => sub.subscription.unsubscribe();
    });
    // تحديث الجلسة تلقائياً فقط والتطبيق في الواجهة
    const app = AppState.addEventListener("change", (st) =>
      getSupabase().then((db) => (st === "active" ? db?.auth.startAutoRefresh() : db?.auth.stopAutoRefresh())),
    );
    return () => {
      unsub?.();
      app.remove();
    };
  }, [load]);

  const refresh = useCallback(async () => {
    const db = await getSupabase();
    const { data } = (await db?.auth.getSession()) ?? { data: { session: null } };
    await load(data.session);
  }, [load]);

  const signOut = useCallback(async () => {
    const db = await getSupabase();
    await db?.auth.signOut();
    setUser(null);
    setProfile(null);
  }, []);

  return <Ctx.Provider value={{ ready, user, profile, refresh, signOut }}>{children}</Ctx.Provider>;
}
