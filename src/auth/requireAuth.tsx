import React from "react";
import { Navigate } from "react-router-dom";
import { authStorage } from "./auth.storage";

export function requireAuth(element: React.ReactNode) {
    const token = authStorage.getAccessToken();
    const user = authStorage.getUser();
    if (!token || !user) return <Navigate to="/login" replace />;
    return element;
}
