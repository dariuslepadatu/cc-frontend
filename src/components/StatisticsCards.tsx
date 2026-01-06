import React from "react";
import { Box, Grid, Paper, Typography } from "@mui/material";
import { TrendingUp, Timer, AssignmentTurnedIn } from "@mui/icons-material";

type Props = {
    totalTasks: number;
    inProgressTasks: number;
    completedTasks: number;
};

type StatCardProps = {
    label: string;
    value: number;
    Icon: React.ElementType;
    accent: "primary" | "secondary" | "success";
};

function StatCard({ label, value, Icon, accent }: StatCardProps) {
    return (
        <Paper
            elevation={0}
            sx={{
                p: 2.5,
                borderRadius: 3,
                border: "1px solid",
                borderColor: "divider",
                bgcolor: "background.paper",
                position: "relative",
                overflow: "hidden",
                transition: "transform 140ms ease, box-shadow 140ms ease, border-color 140ms ease",
                "&:hover": {
                    transform: "translateY(-2px)",
                    boxShadow: "0 10px 30px rgba(0,0,0,0.08)",
                    borderColor: "rgba(14,165,233,0.35)"
                },
                "&::after": {
                    content: '""',
                    position: "absolute",
                    inset: 0,
                    pointerEvents: "none",
                    background:
                        "radial-gradient(600px circle at 0% 0%, rgba(14,165,233,0.10), transparent 50%)"
                }
            }}
        >
            <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
                <Box
                    sx={{
                        width: 44,
                        height: 44,
                        borderRadius: 2.5,
                        display: "grid",
                        placeItems: "center",
                        bgcolor: `${accent}.main`,
                        color: "common.white",
                        boxShadow: "0 10px 22px rgba(0,0,0,0.10)"
                    }}
                >
                    <Icon fontSize="small" />
                </Box>

                <Box sx={{ minWidth: 0 }}>
                    <Typography
                        variant="overline"
                        sx={{ color: "text.secondary", letterSpacing: "0.06em" }}
                    >
                        {label}
                    </Typography>

                    <Typography
                        variant="h4"
                        sx={{
                            fontWeight: 900,
                            lineHeight: 1.1,
                            letterSpacing: "-0.02em"
                        }}
                    >
                        {value}
                    </Typography>
                </Box>
            </Box>
        </Paper>
    );
}

export function StatisticsCards({ totalTasks, inProgressTasks, completedTasks }: Props) {
    return (
        <Grid container spacing={2.5} sx={{ mb: 3.5 }}>
            <Grid item xs={12} md={4}>
                <StatCard label="Total tasks" value={totalTasks} Icon={TrendingUp} accent="primary" />
            </Grid>

            <Grid item xs={12} md={4}>
                <StatCard label="In progress" value={inProgressTasks} Icon={Timer} accent="secondary" />
            </Grid>

            <Grid item xs={12} md={4}>
                <StatCard
                    label="Completed"
                    value={completedTasks}
                    Icon={AssignmentTurnedIn}
                    accent="success"
                />
            </Grid>
        </Grid>
    );
}
