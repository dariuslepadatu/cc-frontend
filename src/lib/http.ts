import { authStorage } from "../auth/auth.storage";
import { authApi } from "../auth/auth.api";

type HttpOptions = {
    headers?: Record<string, string>;
};

async function parseJsonSafely<T>(res: Response): Promise<T> {
    const text = await res.text();
    if (!text) return {} as T;
    try {
        return JSON.parse(text) as T;
    } catch {
        // fallback dacă backend-ul trimite plain text
        return { message: text } as unknown as T;
    }
}

async function request<T>(input: RequestInfo, init: RequestInit, retry = true): Promise<T> {
    const res = await fetch(input, init);

    if (res.status === 401 && retry) {
        // încercăm refresh
        const refresh = authStorage.getRefreshToken();
        if (refresh) {
            try {
                const refreshed = await authApi.refresh(refresh);
                localStorage.setItem("access_token", refreshed.access_token);

                const headers = new Headers(init.headers);
                headers.set("Authorization", `Bearer ${refreshed.access_token}`);

                return request<T>(input, { ...init, headers }, false);
            } catch {
                authStorage.clear();
            }
        }
    }

    if (!res.ok) {
        const body = await parseJsonSafely<any>(res);
        const msg = body?.error || body?.message || `HTTP ${res.status}`;
        throw new Error(msg);
    }

    return parseJsonSafely<T>(res);
}

export const http = {
    get<T>(url: string, options: HttpOptions = {}) {
        const token = authStorage.getAccessToken();
        const headers: Record<string, string> = {
            ...(options.headers ?? {}),
            ...(token ? { Authorization: `Bearer ${token}` } : {})
        };
        return request<T>(url, { method: "GET", headers }, true);
    },

    post<T>(url: string, body?: unknown, options: HttpOptions = {}) {
        const token = authStorage.getAccessToken();
        const headers: Record<string, string> = {
            "Content-Type": "application/json",
            ...(options.headers ?? {}),
            ...(token ? { Authorization: `Bearer ${token}` } : {})
        };
        return request<T>(
            url,
            { method: "POST", headers, body: body === undefined ? undefined : JSON.stringify(body) },
            true
        );
    },

    put<T>(url: string, body?: unknown, options: HttpOptions = {}) {
        const token = authStorage.getAccessToken();
        const headers: Record<string, string> = {
            "Content-Type": "application/json",
            ...(options.headers ?? {}),
            ...(token ? { Authorization: `Bearer ${token}` } : {})
        };
        return request<T>(
            url,
            { method: "PUT", headers, body: body === undefined ? undefined : JSON.stringify(body) },
            true
        );
    },

    delete<T>(url: string, options: HttpOptions = {}) {
        const token = authStorage.getAccessToken();
        const headers: Record<string, string> = {
            ...(options.headers ?? {}),
            ...(token ? { Authorization: `Bearer ${token}` } : {})
        };
        return request<T>(url, { method: "DELETE", headers }, true);
    }
};
