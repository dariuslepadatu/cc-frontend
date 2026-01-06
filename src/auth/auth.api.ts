import { http } from "../lib/http";

export type RegisterRequest = {
    username: string;
    email: string;
    password: string;
    first_name: string;
    last_name: string;
};

export type LoginRequest = {
    username: string;
    password: string;
};

export type IdentityUser = {
    id: string;
    username: string;
    email?: string;
    firstName?: string;
    lastName?: string;
};


const AUTH_BASE = import.meta.env.VITE_AUTH_BASE ?? "/auth";

export const authApi = {
    login(req: LoginRequest) {
        return http.post<{
            access_token: string;
            refresh_token: string;
        }>(`${AUTH_BASE}/login`, {
            username: req.username.trim(),
            password: req.password
        });
    },

    register(req: RegisterRequest) {
        return http.post<void>(`${AUTH_BASE}/register`, {
            ...req,
            email: req.email.toLowerCase()
        });
    },

    validate(token: string) {
        return http
            .post(
                `${AUTH_BASE}/validate`,
                {},
                { headers: { Authorization: `Bearer ${token}` } }
            )
            .then(() => true)
            .catch(() => false);
    },

    refresh(refresh_token: string) {
        return http.post<{ access_token: string }>(
            `${AUTH_BASE}/refresh_token`,
            { refresh_token }
        );
    },

    getUsers(accessToken: string) {
        return http.get<{ users: IdentityUser[] }>(`${AUTH_BASE}/get_users`, {
            headers: { Authorization: `Bearer ${accessToken}` }
        });
    }
};
