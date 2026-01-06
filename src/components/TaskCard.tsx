import React, { useMemo } from "react";
import { Card, CardContent, Box, Typography, IconButton, Stack, Chip, Zoom } from "@mui/material";
import { MoreVert } from "@mui/icons-material";
import { Draggable } from "@hello-pangea/dnd";
import type { Task } from "../tasks/types";
import type { IdentityUser } from "../auth/auth.api";

function statusLabel(status: Task["status"]) {
    switch (status) {
        case "NEASIGNAT":
            return "Neasignat";
        case "IN_PROGRES":
            return "In progres";
        case "IN_REVIZUIRE":
            return "In revizuire";
        case "TERMINAT":
            return "Terminat";
        default:
            return status;
    }
}

function userLabel(u: IdentityUser) {
    const full = `${u.firstName ?? ""} ${u.lastName ?? ""}`.trim();
    return full || u.username || "Unknown";
}

export function TaskCard({
                             task,
                             index,
                             onEditClick,
                             animationDelay,
                             borderColor,
                             users,
                             usersLoaded
                         }: {
    task: Task;
    index: number;
    onEditClick: (task: Task) => void;
    animationDelay: number;
    borderColor: string;
    users: IdentityUser[];
    usersLoaded: boolean;
}) {
    const assigneeText = useMemo(() => {
        if (!task.assigneeId) return null;

        if (!usersLoaded) return "Loading…";

        const u = users.find((x) => x.id === task.assigneeId);
        return u ? userLabel(u) : "Unknown user";
    }, [task.assigneeId, users, usersLoaded]);

    return (
        <Draggable draggableId={task.id} index={index}>
            {(provided, snapshot) => (
                <Zoom in timeout={250 + animationDelay}>
                    <Card
                        ref={provided.innerRef}
                        {...provided.draggableProps}
                        {...provided.dragHandleProps}
                        elevation={0}
                        sx={{
                            cursor: snapshot.isDragging ? "grabbing" : "grab",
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
                                <IconButton
                                    size="small"
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        onEditClick(task);
                                    }}
                                >
                                    <MoreVert fontSize="small" />
                                </IconButton>
                            </Box>

                            <Typography variant="body2" color="text.secondary" sx={{ mb: 2, lineHeight: 1.6 }}>
                                {task.description}
                            </Typography>

                            <Stack direction="row" spacing={1} flexWrap="wrap">
                                <Chip label={statusLabel(task.status)} size="small" sx={{ fontWeight: 800 }} />
                                <Chip label={`Difficulty: ${task.difficulty}`} size="small" />
                                <Chip label={`Urgency: ${task.urgency}`} size="small" />
                                {assigneeText && <Chip label={`Assignee: ${assigneeText}`} size="small" />}
                            </Stack>
                        </CardContent>
                    </Card>
                </Zoom>
            )}
        </Draggable>
    );
}
