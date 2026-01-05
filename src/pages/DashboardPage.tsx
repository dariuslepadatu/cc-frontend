import React, { useEffect, useMemo, useState } from "react";
import { Box, Container, Fab, Grid, Tooltip, Typography } from "@mui/material";
import { Add, RadioButtonUnchecked, PlayCircle, CheckCircle } from "@mui/icons-material";
import { useAuth } from "../auth/AuthContext";
import { tasksApi } from "../tasks/tasks.api";
import type { Task } from "../tasks/types";
import { AppHeader } from "../components/AppHeader";
import { StatisticsCards } from "../components/StatisticsCards";
import { FiltersToolbar } from "../components/FiltersToolbar";
import { KanbanColumn } from "../components/KanbanColumn";
import { CreateTaskDialog } from "../components/CreateTaskDialog";
import { EditTaskDialog } from "../components/EditTaskDialog";

export default function DashboardPage() {
    const { user, logout } = useAuth();

    const [tasks, setTasks] = useState<Task[]>([]);
    const [searchQuery, setSearchQuery] = useState("");
    const [statusFilter, setStatusFilter] = useState<"ALL" | Task["status"]>("ALL");

    const [createOpen, setCreateOpen] = useState(false);
    const [editing, setEditing] = useState<Task | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    const [newTask, setNewTask] = useState({
        title: "",
        description: "",
        status: "TODO" as const,
        priority: "MEDIUM" as const
    });

    const load = async () => {
        setIsLoading(true);
        try {
            const data = await tasksApi.getAll();
            setTasks(data);
        } catch (e) {
            console.error(e);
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
                t.title.toLowerCase().includes(q) || (t.description ?? "").toLowerCase().includes(q);
            const matchesStatus = statusFilter === "ALL" || t.status === statusFilter;
            return matchesSearch && matchesStatus;
        });
    }, [tasks, searchQuery, statusFilter]);

    const byStatus = useMemo(
        () => ({
            TODO: filtered.filter((t) => t.status === "TODO"),
            IN_PROGRESS: filtered.filter((t) => t.status === "IN_PROGRESS"),
            DONE: filtered.filter((t) => t.status === "DONE")
        }),
        [filtered]
    );

    const stats = useMemo(
        () => ({
            total: tasks.length,
            inProgress: tasks.filter((t) => t.status === "IN_PROGRESS").length,
            completed: tasks.filter((t) => t.status === "DONE").length
        }),
        [tasks]
    );

    const createTask = async () => {
        await tasksApi.create(newTask);
        setCreateOpen(false);
        setNewTask({ title: "", description: "", status: "TODO", priority: "MEDIUM" });
        await load();
    };

    const saveTask = async () => {
        if (!editing) return;
        await tasksApi.updateDetails(editing.id, {
            title: editing.title,
            description: editing.description,
            priority: editing.priority
        });
        await tasksApi.setStatus(editing.id, editing.status);

        if (editing.assigneeId) await tasksApi.assign(editing.id, editing.assigneeId);
        else await tasksApi.unassign(editing.id);

        setEditing(null);
        await load();
    };

    const deleteTask = async () => {
        if (!editing) return;
        await tasksApi.delete(editing.id);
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
                <StatisticsCards totalTasks={stats.total} inProgressTasks={stats.inProgress} completedTasks={stats.completed} />

                <FiltersToolbar
                    searchQuery={searchQuery}
                    onSearchChange={setSearchQuery}
                    statusFilter={statusFilter}
                    onStatusFilterChange={(v) => setStatusFilter(v)}
                />

                {isLoading ? (
                    <Box sx={{ textAlign: "center", py: 8 }}>
                        <Typography variant="h6" color="text.secondary">
                            Loading tasks...
                        </Typography>
                    </Box>
                ) : (
                    <Grid container spacing={3}>
                        <Grid item xs={12} md={4}>
                            <KanbanColumn
                                title="To Do"
                                icon={<RadioButtonUnchecked />}
                                tasks={byStatus.TODO}
                                onTaskEdit={setEditing}
                                backgroundColor="linear-gradient(135deg, #f1f5f9 0%, #f8fafc 100%)"
                                borderColor="#cbd5e1"
                                iconColor="#64748b"
                                animationDelay={300}
                                taskBorderColor="linear-gradient(90deg, #94a3b8 0%, #64748b 100%)"
                            />
                        </Grid>

                        <Grid item xs={12} md={4}>
                            <KanbanColumn
                                title="In Progress"
                                icon={<PlayCircle />}
                                tasks={byStatus.IN_PROGRESS}
                                onTaskEdit={setEditing}
                                backgroundColor="linear-gradient(135deg, #e0f2fe 0%, #f0f9ff 100%)"
                                borderColor="#7dd3fc"
                                iconColor="#0ea5e9"
                                chipColor="primary"
                                animationDelay={400}
                                taskBorderColor="linear-gradient(90deg, #0ea5e9 0%, #06b6d4 100%)"
                            />
                        </Grid>

                        <Grid item xs={12} md={4}>
                            <KanbanColumn
                                title="Done"
                                icon={<CheckCircle />}
                                tasks={byStatus.DONE}
                                onTaskEdit={setEditing}
                                backgroundColor="linear-gradient(135deg, #d1fae5 0%, #f0fdf4 100%)"
                                borderColor="#6ee7b7"
                                iconColor="#10b981"
                                chipColor="success"
                                animationDelay={500}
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
                onDelete={deleteTask}
                onTaskChange={(t) => setEditing(t)}
            />
        </Box>
    );
}
