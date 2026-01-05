export type User = { id: string; username: string; email: string };

const KEYS = {
    access: "access_token",
    refresh: "refresh_token",
    user: "user"
};

export const authStorage = {
    getAccessToken(): string | null {
        return localStorage.getItem(KEYS.access);
    },
    getRefreshToken(): string | null {
        return localStorage.getItem(KEYS.refresh);
    },
    getUser(): User | null {
        const raw = localStorage.getItem(KEYS.user);
        if (!raw) return null;
        try {
            return JSON.parse(raw) as User;
        } catch {
            return null;
        }
    },
    setSession(payload: { access_token: string; refresh_token: string; user: User }) {
        localStorage.setItem(KEYS.access, payload.access_token);
        localStorage.setItem(KEYS.refresh, payload.refresh_token);
        localStorage.setItem(KEYS.user, JSON.stringify(payload.user));
    },
    clear() {
        localStorage.removeItem(KEYS.access);
        localStorage.removeItem(KEYS.refresh);
        localStorage.removeItem(KEYS.user);
    }
};
