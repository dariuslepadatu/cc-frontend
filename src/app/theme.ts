import { createTheme } from "@mui/material/styles";

export const theme = createTheme({
    palette: {
        mode: "light",
        primary: { main: "#0ea5e9" },
        secondary: { main: "#14b8a6" },
        background: { default: "#f8fafc", paper: "#ffffff" },
        text: { primary: "#0f172a", secondary: "#475569" },
        success: { main: "#10b981" },
        warning: { main: "#f59e0b" },
        error: { main: "#ef4444" }
    },
    shape: { borderRadius: 12 },
    typography: {
        fontFamily: `system-ui, -apple-system, Segoe UI, Roboto, Helvetica, Arial, sans-serif`,
        h1: { fontWeight: 800, fontSize: "2.2rem" },
        h2: { fontWeight: 700, fontSize: "1.8rem" },
        h6: { fontWeight: 700 }
    }
});
