import React, { createContext, useCallback, useContext, useMemo, useState } from "react";
import { authStorage, type User } from "./auth.storage";
import { authApi } from "./auth.api";

type AuthState = {
    user: User | null;
    accessToken: string | null;
    isAuthenticated: boolean;
    login(email: string, password: string): Promise<void>;
    register(
        username: string,
        email: string,
        password: string,
        firstName: string,
        lastName: string
    ): Promise<void>;
    logout(): void;
    ensureFreshToken(): Promise<string | null>;
};

const AuthContext = createContext<AuthState | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
    const [user, setUser] = useState<User | null>(authStorage.getUser());
    const [accessToken, setAccessToken] = useState<string | null>(authStorage.getAccessToken());

    const logout = useCallback(() => {
        authStorage.clear();
        setUser(null);
        setAccessToken(null);
    }, []);

    const login = useCallback(async (username: string, password: string) => {
        const res = await authApi.login({ username, password });
        authStorage.setSession(res);
        setUser(res.user);
        setAccessToken(res.access_token);
    }, []);

    const register = useCallback(
        async (username: string, email: string, password: string, firstName: string, lastName: string) => {
            const res = await authApi.register({
                username,
                email,
                password,
                first_name: firstName,
                last_name: lastName
            });

            authStorage.setSession(res);
            setUser(res.user);
            setAccessToken(res.access_token);
        },
        []
    );

    const ensureFreshToken = useCallback(async () => {
        const currentAccess = authStorage.getAccessToken();
        if (currentAccess) {
            const ok = await authApi.validate(currentAccess);
            if (ok) return currentAccess;
        }
        const refresh = authStorage.getRefreshToken();
        if (!refresh) return null;

        try {
            const refreshed = await authApi.refresh(refresh);
            localStorage.setItem("access_token", refreshed.access_token);
            setAccessToken(refreshed.access_token);
            return refreshed.access_token;
        } catch {
            logout();
            return null;
        }
    }, [logout]);

    const value = useMemo<AuthState>(
        () => ({
            user,
            accessToken,
            isAuthenticated: Boolean(user && accessToken),
            login,
            register,
            logout,
            ensureFreshToken
        }),
        [user, accessToken, login, register, logout, ensureFreshToken]
    );

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
    const ctx = useContext(AuthContext);
    if (!ctx) throw new Error("useAuth must be used within AuthProvider");
    return ctx;
}
