export type JwtPayload = {
    sub?: string;
    preferred_username?: string;
    email?: string;
};

export function decodeJwt(token: string): JwtPayload | null {
    try {
        const part = token.split(".")[1];
        if (!part) return null;
        const json = atob(part.replace(/-/g, "+").replace(/_/g, "/"));
        return JSON.parse(json) as JwtPayload;
    } catch {
        return null;
    }
}
