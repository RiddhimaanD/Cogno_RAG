import { createContext, createElement, useCallback, useContext, useEffect, useMemo, useState, type ReactNode, } from "react";
import type { Session } from "@supabase/supabase-js";
import { supabase } from "../lib/supabaseClient";
import type { AppUser } from "../types";
interface AuthContextValue {
    user: AppUser | null;
    session: Session | null;
    loading: boolean;
    signIn: (email: string, password: string) => Promise<void>;
    signUp: (email: string, password: string) => Promise<void>;
    signOut: () => Promise<void>;
}
const AuthContext = createContext<AuthContextValue | undefined>(undefined);
function toAppUser(session: Session | null): AppUser | null {
    if (!session?.user)
        return null;
    return { id: session.user.id, email: session.user.email ?? null };
}
export function AuthProvider({ children }: {
    children: ReactNode;
}) {
    const [session, setSession] = useState<Session | null>(null);
    const [loading, setLoading] = useState(true);
    useEffect(() => {
        supabase.auth.getSession().then(({ data }) => {
            setSession(data.session);
            setLoading(false);
        });
        const { data: listener } = supabase.auth.onAuthStateChange((_event, newSession) => {
            setSession(newSession);
        });
        return () => listener.subscription.unsubscribe();
    }, []);
    const signIn = useCallback(async (email: string, password: string) => {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error)
            throw error;
    }, []);
    const signUp = useCallback(async (email: string, password: string) => {
        const { error } = await supabase.auth.signUp({ email, password });
        if (error)
            throw error;
    }, []);
    const signOut = useCallback(async () => {
        const { error } = await supabase.auth.signOut();
        if (error)
            throw error;
    }, []);
    const value = useMemo<AuthContextValue>(() => ({ user: toAppUser(session), session, loading, signIn, signUp, signOut }), [session, loading, signIn, signUp, signOut]);
    return createElement(AuthContext.Provider, { value }, children);
}
export function useAuth(): AuthContextValue {
    const ctx = useContext(AuthContext);
    if (!ctx)
        throw new Error("useAuth must be used within an <AuthProvider>");
    return ctx;
}
