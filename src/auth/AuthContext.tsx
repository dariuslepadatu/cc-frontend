import React, {
    createContext,
    useCallback,
    useContext,
    useEffect,
    useMemo,
    useState
} from "react";
import { authApi } from "./auth.api";
import { authStorage, type User } from "./auth.storage";

type AuthState = {
    user: User | null;
    accessToken: string | null;
    isAuthenticated: boolean;
    bootstrapping: boolean;

    login(username: string, password: string): Promise<void>;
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
    const [accessToken, setAccessToken] = useState<string | null>(
        authStorage.getAccessToken()
    );
    const [bootstrapping, setBootstrapping] = useState(true);

    // ---------- LOGOUT ----------
    const logout = useCallback(() => {
        authStorage.clear();
        setUser(null);
        setAccessToken(null);
    }, []);

    // ---------- LOGIN ----------
    const login = useCallback(async (username: string, password: string) => {
        const tokens = await authApi.login({ username, password });

        const user: User = {
            id: username,
            username,
            email: username
        };

        authStorage.setTokens(tokens.access_token, tokens.refresh_token);
        authStorage.setUser(user);

        setUser(user);
        setAccessToken(tokens.access_token);
    }, []);

    // ---------- REGISTER + AUTO LOGIN ----------
    const register = useCallback(
        async (
            username: string,
            email: string,
            password: string,
            firstName: string,
            lastName: string
        ) => {
            await authApi.register({
                username,
                email,
                password,
                first_name: firstName,
                last_name: lastName
            });

            // login automat după register
            await login(username, password);
        },
        [login]
    );

    // ---------- REFRESH TOKEN ----------
    const ensureFreshToken = useCallback(async () => {
        const current = authStorage.getAccessToken();
        if (current && (await authApi.validate(current))) {
            return current;
        }

        const refresh = authStorage.getRefreshToken();
        if (!refresh) {
            logout();
            return null;
        }

        try {
            const refreshed = await authApi.refresh(refresh);
            authStorage.setTokens(refreshed.access_token);
            setAccessToken(refreshed.access_token);
            return refreshed.access_token;
        } catch {
            logout();
            return null;
        }
    }, [logout]);

    // ---------- BOOTSTRAP (PAGE REFRESH) ----------
    useEffect(() => {
        const bootstrap = async () => {
            const token = authStorage.getAccessToken();
            const storedUser = authStorage.getUser();

            if (!token || !storedUser) {
                setBootstrapping(false);
                return;
            }

            const ok = await authApi.validate(token);
            if (!ok) {
                logout();
            } else {
                setUser(storedUser);
                setAccessToken(token);
            }

            setBootstrapping(false);
        };

        bootstrap();
    }, [logout]);

    const value = useMemo<AuthState>(
        () => ({
            user,
            accessToken,
            isAuthenticated: Boolean(user && accessToken),
            bootstrapping,
            login,
            register,
            logout,
            ensureFreshToken
        }),
        [
            user,
            accessToken,
            bootstrapping,
            login,
            register,
            logout,
            ensureFreshToken
        ]
    );

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
    const ctx = useContext(AuthContext);
    if (!ctx) {
        throw new Error("useAuth must be used within AuthProvider");
    }
    return ctx;
}
