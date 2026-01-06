import React from "react";
import { Box, Paper, Stack, Typography, Chip, Fade } from "@mui/material";
import { Droppable } from "@hello-pangea/dnd";
import { TaskCard } from "./TaskCard";
import type { Task } from "../tasks/types";
import type { IdentityUser } from "../auth/auth.api";

export function KanbanColumn({
                                 droppableId,
                                 title,
                                 icon,
                                 tasks,
                                 onTaskEdit,
                                 backgroundColor,
                                 borderColor,
                                 iconColor,
                                 chipColor = "default",
                                 animationDelay,
                                 taskBorderColor,
                                 users,
                                 usersLoaded
                             }: {
    droppableId: string;
    title: string;
    icon: React.ReactNode;
    tasks: Task[];
    onTaskEdit: (task: Task) => void;
    backgroundColor: string;
    borderColor: string;
    iconColor: string;
    chipColor?: "default" | "primary" | "secondary" | "error" | "info" | "success" | "warning";
    animationDelay: number;
    taskBorderColor: string;
    users: IdentityUser[];
    usersLoaded: boolean;
}) {
    return (
        <Fade in timeout={animationDelay}>
            <Box>
                <Paper
                    sx={{
                        p: 2,
                        mb: 2,
                        borderRadius: 2,
                        background: backgroundColor,
                        border: `1px solid ${borderColor}`
                    }}
                >
                    <Stack direction="row" spacing={1.5} alignItems="center">
                        <Box sx={{ color: iconColor, display: "flex" }}>{icon}</Box>
                        <Typography variant="h6" sx={{ fontWeight: 800, flexGrow: 1 }}>
                            {title}
                        </Typography>
                        <Chip label={tasks.length} size="small" color={chipColor} sx={{ fontWeight: 800 }} />
                    </Stack>
                </Paper>

                <Droppable droppableId={droppableId}>
                    {(provided, snapshot) => (
                        <Stack
                            spacing={2}
                            ref={provided.innerRef}
                            {...provided.droppableProps}
                            sx={{
                                minHeight: 100,
                                p: 1,
                                borderRadius: 2,
                                outline: snapshot.isDraggingOver ? "2px dashed #94a3b8" : "none"
                            }}
                        >
                            {tasks.map((task, idx) => (
                                <TaskCard
                                    key={task.id}
                                    task={task}
                                    index={idx}
                                    onEditClick={onTaskEdit}
                                    animationDelay={idx * 40}
                                    borderColor={taskBorderColor}
                                    users={users}
                                    usersLoaded={usersLoaded}
                                />
                            ))}
                            {provided.placeholder}
                        </Stack>
                    )}
                </Droppable>
            </Box>
        </Fade>
    );
}
