import React, { useEffect, useMemo, useState } from "react";
import { Box, Container, Fab, Grid, Tooltip, Typography } from "@mui/material";
import {
    Add,
    RadioButtonUnchecked,
    PlayCircle,
    RateReview,
    CheckCircle
} from "@mui/icons-material";
import { useAuth } from "../auth/AuthContext";
import { tasksApi } from "../tasks/tasks.api";
import type { Task, TaskStatus } from "../tasks/types";
import { AppHeader } from "../components/AppHeader";
import { FiltersToolbar } from "../components/FiltersToolbar";
import { KanbanColumn } from "../components/KanbanColumn";
import { CreateTaskDialog, type CreateTaskForm } from "../components/CreateTaskDialog";
import { EditTaskDialog } from "../components/EditTaskDialog";

const DEFAULT_PROJECT_ID = "00000000-0000-0000-0000-000000000001";

export default function DashboardPage() {
    const { user, logout } = useAuth();

    const [tasks, setTasks] = useState<Task[]>([]);
    const [searchQuery, setSearchQuery] = useState("");
    const [statusFilter, setStatusFilter] = useState<"ALL" | TaskStatus>("ALL");

    const [createOpen, setCreateOpen] = useState(false);
    const [editing, setEditing] = useState<Task | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    const [newTask, setNewTask] = useState<CreateTaskForm>({
        projectId: DEFAULT_PROJECT_ID,
        title: "",
        description: "",
        difficulty: 3,
        urgency: 3
    });

    const load = async () => {
        setIsLoading(true);
        try {
            const data = await tasksApi.getAll();
            setTasks(Array.isArray(data) ? data : []);
        } catch (e) {
            console.error(e);
            setTasks([]);
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        if (!user) return;
        load();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [user]);

    const filtered = useMemo(() => {
        const q = searchQuery.toLowerCase();
        return tasks.filter((t) => {
            const matchesSearch =
                t.title.toLowerCase().includes(q) ||
                (t.description ?? "").toLowerCase().includes(q);

            const matchesStatus = statusFilter === "ALL" || t.status === statusFilter;
            return matchesSearch && matchesStatus;
        });
    }, [tasks, searchQuery, statusFilter]);

    const byStatus = useMemo(
        () => ({
            NEASIGNAT: filtered.filter((t) => t.status === "NEASIGNAT"),
            IN_PROGRES: filtered.filter((t) => t.status === "IN_PROGRES"),
            IN_REVIZUIRE: filtered.filter((t) => t.status === "IN_REVIZUIRE"),
            TERMINAT: filtered.filter((t) => t.status === "TERMINAT")
        }),
        [filtered]
    );

    const createTask = async () => {
        if (!newTask.projectId.trim()) return;
        if (!newTask.title.trim()) return;
        if (!newTask.description.trim()) return;

        await tasksApi.create(newTask);
        setCreateOpen(false);
        setNewTask({
            projectId: DEFAULT_PROJECT_ID,
            title: "",
            description: "",
            difficulty: 3,
            urgency: 3
        });
        await load();
    };

    const saveTask = async (patch: {
        title: string;
        description: string;
        difficulty: number;
        urgency: number;
        status: TaskStatus;
    }) => {
        if (!editing) return;

        await tasksApi.updateDetails(editing.id, {
            title: patch.title,
            description: patch.description,
            difficulty: patch.difficulty,
            urgency: patch.urgency
        });

        await tasksApi.setStatus(editing.id, patch.status);

        setEditing(null);
        await load();
    };

    if (!user) {
        return (
            <Box sx={{ minHeight: "100%", display: "flex", alignItems: "center", justifyContent: "center" }}>
                <Typography color="text.secondary">Session not found. Please login again.</Typography>
            </Box>
        );
    }

    return (
        <Box sx={{ minHeight: "100%", bgcolor: "background.default" }}>
            <AppHeader user={user} onLogout={logout} />

            <Container maxWidth="xl" sx={{ py: 4 }}>
                <FiltersToolbar
                    searchQuery={searchQuery}
                    onSearchChange={setSearchQuery}
                    statusFilter={statusFilter}
                    onStatusFilterChange={setStatusFilter}
                />

                {isLoading ? (
                    <Box sx={{ textAlign: "center", py: 8 }}>
                        <Typography variant="h6" color="text.secondary">
                            Loading tasks...
                        </Typography>
                    </Box>
                ) : (
                    <Grid container spacing={3}>
                        <Grid item xs={12} md={3}>
                            <KanbanColumn
                                title="Neasignat"
                                icon={<RadioButtonUnchecked />}
                                tasks={byStatus.NEASIGNAT}
                                onTaskEdit={setEditing}
                                backgroundColor="linear-gradient(135deg, #f1f5f9 0%, #f8fafc 100%)"
                                borderColor="#cbd5e1"
                                iconColor="#64748b"
                                animationDelay={250}
                                taskBorderColor="linear-gradient(90deg, #94a3b8 0%, #64748b 100%)"
                            />
                        </Grid>

                        <Grid item xs={12} md={3}>
                            <KanbanColumn
                                title="In progres"
                                icon={<PlayCircle />}
                                tasks={byStatus.IN_PROGRES}
                                onTaskEdit={setEditing}
                                backgroundColor="linear-gradient(135deg, #e0f2fe 0%, #f0f9ff 100%)"
                                borderColor="#7dd3fc"
                                iconColor="#0ea5e9"
                                chipColor="primary"
                                animationDelay={300}
                                taskBorderColor="linear-gradient(90deg, #0ea5e9 0%, #06b6d4 100%)"
                            />
                        </Grid>

                        <Grid item xs={12} md={3}>
                            <KanbanColumn
                                title="In revizuire"
                                icon={<RateReview />}
                                tasks={byStatus.IN_REVIZUIRE}
                                onTaskEdit={setEditing}
                                backgroundColor="linear-gradient(135deg, #fef3c7 0%, #fffbeb 100%)"
                                borderColor="#f59e0b"
                                iconColor="#b45309"
                                chipColor="warning"
                                animationDelay={350}
                                taskBorderColor="linear-gradient(90deg, #f59e0b 0%, #d97706 100%)"
                            />
                        </Grid>

                        <Grid item xs={12} md={3}>
                            <KanbanColumn
                                title="Terminat"
                                icon={<CheckCircle />}
                                tasks={byStatus.TERMINAT}
                                onTaskEdit={setEditing}
                                backgroundColor="linear-gradient(135deg, #d1fae5 0%, #f0fdf4 100%)"
                                borderColor="#6ee7b7"
                                iconColor="#10b981"
                                chipColor="success"
                                animationDelay={400}
                                taskBorderColor="linear-gradient(90deg, #10b981 0%, #059669 100%)"
                            />
                        </Grid>
                    </Grid>
                )}
            </Container>

            <Tooltip title="Create New Task" placement="left">
                <Fab
                    color="primary"
                    sx={{ position: "fixed", bottom: 32, right: 32, width: 64, height: 64 }}
                    onClick={() => setCreateOpen(true)}
                >
                    <Add sx={{ fontSize: 32 }} />
                </Fab>
            </Tooltip>

            <CreateTaskDialog
                open={createOpen}
                onClose={() => setCreateOpen(false)}
                onSubmit={createTask}
                taskData={newTask}
                onTaskDataChange={setNewTask}
            />

            <EditTaskDialog
                open={Boolean(editing)}
                task={editing}
                onClose={() => setEditing(null)}
                onSave={saveTask}
            />
        </Box>
    );
}
