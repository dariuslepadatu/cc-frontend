import React, { useState } from "react";
import { AppBar, Toolbar, Box, Typography, IconButton, Menu, MenuItem, Avatar } from "@mui/material";
import { AccountCircle, Logout } from "@mui/icons-material";

export type HeaderUser = { username: string };

export function AppHeader({ user, onLogout }: { user: HeaderUser; onLogout: () => void }) {
    const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);

    return (
        <AppBar position="sticky" elevation={1} sx={{ bgcolor: "white", borderBottom: "1px solid #e2e8f0" }}>
            <Toolbar sx={{ justifyContent: "space-between" }}>
                <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
                    <Box
                        sx={{
                            width: 40,
                            height: 40,
                            borderRadius: 2,
                            background: "linear-gradient(135deg, #0ea5e9 0%, #14b8a6 100%)",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            fontWeight: 700,
                            fontSize: "1.2rem",
                            color: "white"
                        }}
                    >
                        T
                    </Box>
                    <Typography
                        variant="h6"
                        sx={{
                            fontWeight: 800,
                            background: "linear-gradient(135deg, #0ea5e9 0%, #14b8a6 100%)",
                            WebkitBackgroundClip: "text",
                            WebkitTextFillColor: "transparent"
                        }}
                    >
                        TaskFlow
                    </Typography>
                </Box>

                <IconButton onClick={(e) => setAnchorEl(e.currentTarget)}>
                    <Avatar sx={{ bgcolor: "primary.main", width: 40, height: 40, fontWeight: 700 }}>
                        {user.username.charAt(0).toUpperCase()}
                    </Avatar>
                </IconButton>

                <Menu
                    anchorEl={anchorEl}
                    open={Boolean(anchorEl)}
                    onClose={() => setAnchorEl(null)}
                    PaperProps={{ sx: { mt: 1, borderRadius: 2, minWidth: 220 } }}
                >
                    <MenuItem disabled>
                        <AccountCircle sx={{ mr: 1.5 }} />
                        {user.username}
                    </MenuItem>
                    <MenuItem
                        onClick={onLogout}
                        sx={{ color: "error.main" }}
                    >
                        <Logout sx={{ mr: 1.5 }} />
                        Sign Out
                    </MenuItem>
                </Menu>
            </Toolbar>
        </AppBar>
    );
}
