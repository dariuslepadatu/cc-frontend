export type User = {
    id: string;
    username: string;
    email: string;
};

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

    setTokens(accessToken: string, refreshToken?: string) {
        localStorage.setItem(KEYS.access, accessToken);
        if (refreshToken) {
            localStorage.setItem(KEYS.refresh, refreshToken);
        }
    },

    setUser(user: User) {
        localStorage.setItem(KEYS.user, JSON.stringify(user));
    },

    clear() {
        localStorage.removeItem(KEYS.access);
        localStorage.removeItem(KEYS.refresh);
        localStorage.removeItem(KEYS.user);
    }
};
