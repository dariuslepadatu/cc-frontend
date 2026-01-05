import React from "react";
import { Card, CardContent, Box, Typography, IconButton, Stack, Chip, Avatar, Zoom } from "@mui/material";
import { MoreVert } from "@mui/icons-material";
import type { Task } from "../tasks/types";

export function TaskCard({
                             task,
                             onEditClick,
                             animationDelay,
                             borderColor
                         }: {
    task: Task;
    onEditClick: (task: Task) => void;
    animationDelay: number;
    borderColor: string;
}) {
    const getPriorityColor = (priority: string) => {
        switch (priority) {
            case "HIGH":
                return "error";
            case "MEDIUM":
                return "warning";
            case "LOW":
                return "success";
            default:
                return "default";
        }
    };

    return (
        <Zoom in timeout={250 + animationDelay}>
            <Card
                elevation={0}
                sx={{
                    cursor: "pointer",
                    position: "relative",
                    overflow: "visible",
                    "&::before": {
                        content: '""',
                        position: "absolute",
                        top: 0,
                        left: 0,
                        right: 0,
                        height: 4,
                        background: borderColor,
                        borderRadius: "12px 12px 0 0"
                    }
                }}
            >
                <CardContent sx={{ p: 2.5 }}>
                    <Box sx={{ display: "flex", justifyContent: "space-between", mb: 1.5 }}>
                        <Typography variant="h6" sx={{ fontSize: "1.05rem", fontWeight: 800 }}>
                            {task.title}
                        </Typography>
                        <IconButton size="small" onClick={() => onEditClick(task)}>
                            <MoreVert fontSize="small" />
                        </IconButton>
                    </Box>

                    {task.description && (
                        <Typography variant="body2" color="text.secondary" sx={{ mb: 2, lineHeight: 1.6 }}>
                            {task.description}
                        </Typography>
                    )}

                    <Stack direction="row" spacing={1} flexWrap="wrap">
                        <Chip label={task.priority} size="small" color={getPriorityColor(task.priority) as any} sx={{ fontWeight: 800 }} />
                        {task.assigneeUsername && (
                            <Chip
                                label={task.assigneeUsername}
                                size="small"
                                avatar={
                                    <Avatar sx={{ bgcolor: "secondary.main", width: 24, height: 24 }}>
                                        {task.assigneeUsername.charAt(0).toUpperCase()}
                                    </Avatar>
                                }
                            />
                        )}
                    </Stack>
                </CardContent>
            </Card>
        </Zoom>
    );
}
