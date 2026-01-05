import React from "react";
import { Box, Grid, Paper, Typography, Zoom } from "@mui/material";
import { TrendingUp, Timer, AssignmentTurnedIn } from "@mui/icons-material";

export function StatisticsCards({
                                    totalTasks,
                                    inProgressTasks,
                                    completedTasks
                                }: {
    totalTasks: number;
    inProgressTasks: number;
    completedTasks: number;
}) {
    return (
        <Grid container spacing={3} sx={{ mb: 4 }}>
            <Grid item xs={12} sm={4}>
                <Zoom in timeout={200}>
                    <Paper sx={{ p: 3, borderRadius: 3, background: "linear-gradient(135deg, #e0f2fe 0%, #f0f9ff 100%)", border: "1px solid #bae6fd" }}>
                        <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
                            <Box sx={{ p: 1.5, borderRadius: 2, bgcolor: "primary.main", display: "flex", color: "white" }}>
                                <TrendingUp />
                            </Box>
                            <Box>
                                <Typography variant="h4" sx={{ fontWeight: 800 }}>{totalTasks}</Typography>
                                <Typography variant="body2" color="text.secondary">Total Tasks</Typography>
                            </Box>
                        </Box>
                    </Paper>
                </Zoom>
            </Grid>

            <Grid item xs={12} sm={4}>
                <Zoom in timeout={300}>
                    <Paper sx={{ p: 3, borderRadius: 3, background: "linear-gradient(135deg, #ccfbf1 0%, #f0fdfa 100%)", border: "1px solid #99f6e4" }}>
                        <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
                            <Box sx={{ p: 1.5, borderRadius: 2, bgcolor: "secondary.main", display: "flex", color: "white" }}>
                                <Timer />
                            </Box>
                            <Box>
                                <Typography variant="h4" sx={{ fontWeight: 800 }}>{inProgressTasks}</Typography>
                                <Typography variant="body2" color="text.secondary">In Progress</Typography>
                            </Box>
                        </Box>
                    </Paper>
                </Zoom>
            </Grid>

            <Grid item xs={12} sm={4}>
                <Zoom in timeout={400}>
                    <Paper sx={{ p: 3, borderRadius: 3, background: "linear-gradient(135deg, #d1fae5 0%, #f0fdf4 100%)", border: "1px solid #a7f3d0" }}>
                        <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
                            <Box sx={{ p: 1.5, borderRadius: 2, bgcolor: "success.main", display: "flex", color: "white" }}>
                                <AssignmentTurnedIn />
                            </Box>
                            <Box>
                                <Typography variant="h4" sx={{ fontWeight: 800 }}>{completedTasks}</Typography>
                                <Typography variant="body2" color="text.secondary">Completed</Typography>
                            </Box>
                        </Box>
                    </Paper>
                </Zoom>
            </Grid>
        </Grid>
    );
}
