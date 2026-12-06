"use client";

import type { User } from "@supabase/supabase-js";
import { createContext, useCallback, useContext, useEffect, useState } from "react";
import type { AccountType, AppRole, ApplicationStatus, Usage } from "@mawil/shared";
import { accountsEnabled, supabase } from "@/lib/supabase/client";

export interface Profile {
  id: string;
  email: string | null;
  full_name: string;
  account_type: AccountType;
  role: AppRole;
  usage: Usage | null;
  goals: string[];
  personalized_at: string | null;
  country: string;
  prefs: Record<string, unknown>;
  activity_enabled: boolean;
  suspended: boolean;
  deletion_requested_at: string | null;
}

export interface Application {
  id: string;
  kind: "lawyer" | "translator" | "arbitrator" | "formation";
  status: ApplicationStatus;
  display_name: string;
  admin_note: string | null;
  [k: string]: unknown;
}

interface AuthState {
  enabled: boolean;
  ready: boolean;
  user: User | null;
  profile: Profile | null;
  application: Application | null;
  unread: number;
  refresh: () => Promise<void>;
  signOut: () => Promise<void>;
}

const Ctx = createContext<AuthState>({
  enabled: false,
  ready: true,
  user: null,
  profile: null,
  application: null,
  unread: 0,
  refresh: async () => {},
  signOut: async () => {},
});

export const useAuth = () => useContext(Ctx);

export default function AuthProvider({ children }: { children: React.ReactNode }) {
  const [ready, setReady] = useState(!accountsEnabled);
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [application, setApplication] = useState<Application | null>(null);
  const [unread, setUnread] = useState(0);

  const load = useCallback(async (u: User | null) => {
    setUser(u);
    if (!u) {
      setProfile(null);
      setApplication(null);
      setUnread(0);
      setReady(true);
      return;
    }
    const db = supabase();
    const [p, a, n] = await Promise.all([
      db.from("profiles").select("*").eq("id", u.id).maybeSingle(),
      db.from("provider_applications").select("*").eq("user_id", u.id).maybeSingle(),
      db.from("notifications").select("id", { count: "exact", head: true }).is("read_at", null),
    ]);
    setProfile((p.data as Profile) ?? null);
    setApplication((a.data as Application) ?? null);
    setUnread(n.count ?? 0);
    setReady(true);
  }, []);

  useEffect(() => {
    if (!accountsEnabled) return;
    const db = supabase();
    db.auth.getUser().then(({ data }) => load(data.user));
    const { data: sub } = db.auth.onAuthStateChange((event, session) => {
      if (event === "SIGNED_IN" || event === "SIGNED_OUT" || event === "USER_UPDATED") void load(session?.user ?? null);
    });
    return () => sub.subscription.unsubscribe();
  }, [load]);

  const refresh = useCallback(async () => {
    if (!accountsEnabled) return;
    const { data } = await supabase().auth.getUser();
    await load(data.user);
  }, [load]);

  const signOut = useCallback(async () => {
    if (!accountsEnabled) return;
    await supabase().auth.signOut();
    await load(null);
  }, [load]);

  return (
    <Ctx.Provider value={{ enabled: accountsEnabled, ready, user, profile, application, unread, refresh, signOut }}>
      {children}
    </Ctx.Provider>
  );
}
