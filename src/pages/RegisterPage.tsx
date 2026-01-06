import React, { useState } from "react";
import {
    Alert,
    Box,
    Button,
    Card,
    CardContent,
    Container,
    IconButton,
    InputAdornment,
    TextField,
    Typography
} from "@mui/material";
import { Visibility, VisibilityOff, PersonAdd, CheckCircle } from "@mui/icons-material";
import { Link as RouterLink, useNavigate } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";

export default function RegisterPage() {
    const nav = useNavigate();
    const { register } = useAuth();

    const [form, setForm] = useState({
        username: "",
        firstName: "",
        lastName: "",
        email: "",
        password: "",
        confirmPassword: ""
    });

    const [showPassword, setShowPassword] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState(false);

    const onChange = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) =>
        setForm((p) => ({ ...p, [k]: e.target.value }));

    const onSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError("");

        if (form.password !== form.confirmPassword) {
            setError("Passwords do not match");
            return;
        }

        if (form.password.length < 8) {
            setError("Password must be at least 8 characters long");
            return;
        }

        setIsLoading(true);
        try {
            await register(
                form.username,
                form.email,
                form.password,
                form.firstName,
                form.lastName
            );

            setSuccess(true);
            setTimeout(
                () => nav("/login", { replace: true, state: { username: form.username } }),
                900
            );
        } catch (err) {
            setError(err instanceof Error ? err.message : "Registration failed");
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <Box
            sx={{
                minHeight: "100%",
                display: "flex",
                alignItems: "center",
                background: "linear-gradient(135deg, #e0f2fe 0%, #ccfbf1 50%, #ddd6fe 100%)"
            }}
        >
            <Container maxWidth="sm">
                <Card elevation={3} sx={{ boxShadow: "0 10px 40px rgba(0,0,0,0.1)" }}>
                    <CardContent sx={{ p: 5 }}>
                        {success ? (
                            <Box sx={{ textAlign: "center" }}>
                                <CheckCircle sx={{ fontSize: 80, color: "#10b981", mb: 2 }} />
                                <Typography
                                    variant="h2"
                                    sx={{
                                        mb: 1,
                                        background:
                                            "linear-gradient(135deg, #0ea5e9 0%, #14b8a6 100%)",
                                        WebkitBackgroundClip: "text",
                                        WebkitTextFillColor: "transparent"
                                    }}
                                >
                                    Account created
                                </Typography>
                                <Typography color="text.secondary">
                                    Redirecting to login…
                                </Typography>
                            </Box>
                        ) : (
                            <>
                                <Box sx={{ textAlign: "center", mb: 4 }}>
                                    <Typography
                                        variant="h1"
                                        sx={{
                                            mb: 1,
                                            background:
                                                "linear-gradient(135deg, #0ea5e9 0%, #14b8a6 100%)",
                                            WebkitBackgroundClip: "text",
                                            WebkitTextFillColor: "transparent"
                                        }}
                                    >
                                        TaskFlow
                                    </Typography>
                                    <Typography variant="body1" color="text.secondary">
                                        Create your account
                                    </Typography>
                                </Box>

                                {error && (
                                    <Alert severity="error" sx={{ mb: 3 }}>
                                        {error}
                                    </Alert>
                                )}

                                <form onSubmit={onSubmit}>
                                    <Box sx={{ display: "flex", flexDirection: "column", gap: 3 }}>
                                        <TextField
                                            label="First name"
                                            value={form.firstName}
                                            onChange={onChange("firstName")}
                                            required
                                            fullWidth
                                            disabled={isLoading}
                                        />

                                        <TextField
                                            label="Last name"
                                            value={form.lastName}
                                            onChange={onChange("lastName")}
                                            required
                                            fullWidth
                                            disabled={isLoading}
                                        />

                                        <TextField
                                            label="Username"
                                            value={form.username}
                                            onChange={onChange("username")}
                                            required
                                            fullWidth
                                            disabled={isLoading}
                                        />

                                        <TextField
                                            label="Email"
                                            type="email"
                                            value={form.email}
                                            onChange={onChange("email")}
                                            required
                                            fullWidth
                                            disabled={isLoading}
                                        />

                                        <TextField
                                            label="Password"
                                            type={showPassword ? "text" : "password"}
                                            value={form.password}
                                            onChange={onChange("password")}
                                            required
                                            fullWidth
                                            disabled={isLoading}
                                            helperText="At least 8 characters"
                                            InputProps={{
                                                endAdornment: (
                                                    <InputAdornment position="end">
                                                        <IconButton
                                                            onClick={() =>
                                                                setShowPassword((v) => !v)
                                                            }
                                                            edge="end"
                                                        >
                                                            {showPassword ? (
                                                                <VisibilityOff />
                                                            ) : (
                                                                <Visibility />
                                                            )}
                                                        </IconButton>
                                                    </InputAdornment>
                                                )
                                            }}
                                        />

                                        <TextField
                                            label="Confirm password"
                                            type={showPassword ? "text" : "password"}
                                            value={form.confirmPassword}
                                            onChange={onChange("confirmPassword")}
                                            required
                                            fullWidth
                                            disabled={isLoading}
                                        />

                                        <Button
                                            type="submit"
                                            variant="contained"
                                            size="large"
                                            disabled={isLoading}
                                            startIcon={<PersonAdd />}
                                            fullWidth
                                            sx={{ py: 1.5 }}
                                        >
                                            {isLoading ? "Creating account…" : "Create account"}
                                        </Button>
                                    </Box>
                                </form>

                                <Box sx={{ mt: 3, textAlign: "center" }}>
                                    <Typography variant="body2" color="text.secondary">
                                        Already have an account?{" "}
                                        <Button
                                            component={RouterLink}
                                            to="/login"
                                            variant="text"
                                            sx={{ fontWeight: 700 }}
                                        >
                                            Sign in
                                        </Button>
                                    </Typography>
                                </Box>
                            </>
                        )}
                    </CardContent>
                </Card>
            </Container>
        </Box>
    );
}
