import React, { useEffect, useMemo, useState } from "react";
import { Box, Container, Fab, Grid, Tooltip, Typography, Snackbar, Alert } from "@mui/material";
import { Add, RadioButtonUnchecked, PlayCircle, FactCheck, CheckCircle } from "@mui/icons-material";
import { DragDropContext, type DropResult } from "@hello-pangea/dnd";

import { useAuth } from "../auth/AuthContext";
import { authApi, type IdentityUser } from "../auth/auth.api";
import { tasksApi } from "../tasks/tasks.api";
import type { Task, TaskStatus } from "../tasks/types";

import { AppHeader } from "../components/AppHeader";
import { FiltersToolbar } from "../components/FiltersToolbar";
import { KanbanColumn } from "../components/KanbanColumn";
import { CreateTaskDialog, type CreateTaskForm } from "../components/CreateTaskDialog";
import { EditTaskDialog } from "../components/EditTaskDialog";

const DEFAULT_PROJECT_ID = "00000000-0000-0000-0000-000000000001";

function isTaskStatus(v: string): v is TaskStatus {
    return v === "NEASIGNAT" || v === "IN_PROGRES" || v === "IN_REVIZUIRE" || v === "TERMINAT";
}

function validateForSubmit(title: string, description: string, difficulty: number, urgency: number) {
    const t = title.trim();
    const d = description.trim();

    if (!t) return "Title is required.";
    if (t.length < 3) return "Title must be at least 3 characters.";
    if (!d) return "Description is required.";
    if (d.length < 5) return "Description must be at least 5 characters.";
    if (difficulty < 1 || difficulty > 5) return "Difficulty must be between 1 and 5.";
    if (urgency < 1 || urgency > 5) return "Urgency must be between 1 and 5.";
    return null;
}

export default function DashboardPage() {
    const { user, logout, accessToken } = useAuth();

    const [tasks, setTasks] = useState<Task[]>([]);
    const [searchQuery, setSearchQuery] = useState("");
    const [statusFilter, setStatusFilter] = useState<"ALL" | TaskStatus>("ALL");

    const [createOpen, setCreateOpen] = useState(false);
    const [editing, setEditing] = useState<Task | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    const [toast, setToast] = useState<string>("");

    const [users, setUsers] = useState<IdentityUser[]>([]);
    const [usersError, setUsersError] = useState<string>("");
    const [usersLoaded, setUsersLoaded] = useState(false);

    const [newTask, setNewTask] = useState<CreateTaskForm>({
        title: "",
        description: "",
        difficulty: 3,
        urgency: 3,
        assigneeId: null
    });

    const loadTasks = async () => {
        setIsLoading(true);
        try {
            const data = await tasksApi.getAll();
            setTasks(Array.isArray(data) ? data : []);
        } catch (e) {
            console.error(e);
            setToast(e instanceof Error ? e.message : "Failed to load tasks");
            setTasks([]);
        } finally {
            setIsLoading(false);
        }
    };

    const loadUsers = async () => {
        if (!accessToken) return;

        setUsersError("");
        setUsersLoaded(false);

        try {
            const res = await authApi.getUsers(accessToken);
            setUsers(Array.isArray(res.users) ? res.users : []);
        } catch (e) {
            setUsers([]);
            setUsersError(e instanceof Error ? e.message : "Failed to load users");
        } finally {
            setUsersLoaded(true);
        }
    };

    useEffect(() => {
        if (!user) return;
        loadTasks();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [user]);

    useEffect(() => {
        if (!accessToken) return;
        loadUsers();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [accessToken]);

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
            NEASIGNAT: filtered.filter((t) => t.status === "NEASIGNAT"),
            IN_PROGRES: filtered.filter((t) => t.status === "IN_PROGRES"),
            IN_REVIZUIRE: filtered.filter((t) => t.status === "IN_REVIZUIRE"),
            TERMINAT: filtered.filter((t) => t.status === "TERMINAT")
        }),
        [filtered]
    );

    const openEdit = async (t: Task) => {
        try {
            const full = await tasksApi.getById(t.id);
            setEditing(full);
        } catch {
            setEditing(t);
        }
    };

    const createTask = async () => {
        const err = validateForSubmit(newTask.title, newTask.description, newTask.difficulty, newTask.urgency);
        if (err) {
            setToast(err);
            return;
        }

        try {
            const created = await tasksApi.create({
                projectId: DEFAULT_PROJECT_ID,
                title: newTask.title.trim(),
                description: newTask.description.trim(),
                difficulty: newTask.difficulty,
                urgency: newTask.urgency
            });

            if (newTask.assigneeId) {
                await tasksApi.assign(created.id, newTask.assigneeId);
            }

            setCreateOpen(false);
            setNewTask({ title: "", description: "", difficulty: 3, urgency: 3, assigneeId: null });
            await loadTasks();
        } catch (e) {
            console.error(e);
            setToast(e instanceof Error ? e.message : "Create failed");
        }
    };

    const saveTaskFromDialog = async (patch: {
        title: string;
        description: string;
        difficulty: number;
        urgency: number;
        status: TaskStatus;
        assigneeId: string | null;
    }) => {
        if (!editing) return;

        const err = validateForSubmit(patch.title, patch.description, patch.difficulty, patch.urgency);
        if (err) {
            setToast(err);
            return;
        }

        try {
            await tasksApi.updateDetails(editing.id, {
                title: patch.title.trim(),
                description: patch.description.trim(),
                difficulty: patch.difficulty,
                urgency: patch.urgency
            });

            const prevAssignee = editing.assigneeId ?? null;
            const nextAssignee = patch.assigneeId ?? null;

            if (prevAssignee !== nextAssignee) {
                if (nextAssignee) {
                    await tasksApi.assign(editing.id, nextAssignee);
                } else {
                    await tasksApi.unassign(editing.id);
                    await tasksApi.setStatus(editing.id, "NEASIGNAT");
                }
            }

            const didUnassign = prevAssignee !== nextAssignee && !nextAssignee;
            if (!didUnassign && editing.status !== patch.status) {
                await tasksApi.setStatus(editing.id, patch.status);
            }

            setEditing(null);
            await loadTasks();
        } catch (e) {
            console.error(e);
            setToast(e instanceof Error ? e.message : "Save failed");
        }
    };

    const applyTransition = async (taskId: string, toStatus: TaskStatus) => {
        const current = await tasksApi.getById(taskId);

        if (toStatus === "NEASIGNAT") {
            await tasksApi.unassign(taskId);
            await tasksApi.setStatus(taskId, "NEASIGNAT");
            return;
        }

        if (toStatus === "IN_PROGRES") {
            if (!current.assigneeId) {
                if (!user?.id) throw new Error("Missing current user id (UUID)");
                await tasksApi.assign(taskId, user.id);
            }
            await tasksApi.setStatus(taskId, "IN_PROGRES");
            return;
        }

        await tasksApi.setStatus(taskId, toStatus);
    };

    const onDragEnd = async (result: DropResult) => {
        const { destination, source, draggableId } = result;
        if (!destination) return;

        const toId = destination.droppableId;
        const fromId = source.droppableId;

        if (!isTaskStatus(toId) || !isTaskStatus(fromId)) return;
        if (toId === fromId && destination.index === source.index) return;

        const prev = tasks;

        try {
            setTasks(prev.map((t) => (t.id === draggableId ? { ...t, status: toId } : t)));
            await applyTransition(draggableId, toId);
            await loadTasks();
        } catch (e) {
            console.error(e);
            setTasks(prev);
            setToast(e instanceof Error ? e.message : "Transition failed");
        }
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
                    onStatusFilterChange={(v) => setStatusFilter(v)}
                />

                {isLoading ? (
                    <Box sx={{ textAlign: "center", py: 8 }}>
                        <Typography variant="h6" color="text.secondary">
                            Loading tasks...
                        </Typography>
                    </Box>
                ) : (
                    <DragDropContext onDragEnd={onDragEnd}>
                        <Grid container spacing={3}>
                            <Grid item xs={12} md={3}>
                                <KanbanColumn
                                    droppableId="NEASIGNAT"
                                    title="Neasignat"
                                    icon={<RadioButtonUnchecked />}
                                    tasks={byStatus.NEASIGNAT}
                                    onTaskEdit={openEdit}
                                    backgroundColor="linear-gradient(135deg, #f1f5f9 0%, #f8fafc 100%)"
                                    borderColor="#cbd5e1"
                                    iconColor="#64748b"
                                    animationDelay={250}
                                    taskBorderColor="linear-gradient(90deg, #94a3b8 0%, #64748b 100%)"
                                    users={users}
                                    usersLoaded={usersLoaded}
                                />
                            </Grid>

                            <Grid item xs={12} md={3}>
                                <KanbanColumn
                                    droppableId="IN_PROGRES"
                                    title="In progres"
                                    icon={<PlayCircle />}
                                    tasks={byStatus.IN_PROGRES}
                                    onTaskEdit={openEdit}
                                    backgroundColor="linear-gradient(135deg, #e0f2fe 0%, #f0f9ff 100%)"
                                    borderColor="#7dd3fc"
                                    iconColor="#0ea5e9"
                                    chipColor="primary"
                                    animationDelay={350}
                                    taskBorderColor="linear-gradient(90deg, #0ea5e9 0%, #06b6d4 100%)"
                                    users={users}
                                    usersLoaded={usersLoaded}
                                />
                            </Grid>

                            <Grid item xs={12} md={3}>
                                <KanbanColumn
                                    droppableId="IN_REVIZUIRE"
                                    title="In revizuire"
                                    icon={<FactCheck />}
                                    tasks={byStatus.IN_REVIZUIRE}
                                    onTaskEdit={openEdit}
                                    backgroundColor="linear-gradient(135deg, #fff7ed 0%, #fffbeb 100%)"
                                    borderColor="#fdba74"
                                    iconColor="#f59e0b"
                                    chipColor="warning"
                                    animationDelay={450}
                                    taskBorderColor="linear-gradient(90deg, #f59e0b 0%, #fb7185 100%)"
                                    users={users}
                                    usersLoaded={usersLoaded}
                                />
                            </Grid>

                            <Grid item xs={12} md={3}>
                                <KanbanColumn
                                    droppableId="TERMINAT"
                                    title="Terminat"
                                    icon={<CheckCircle />}
                                    tasks={byStatus.TERMINAT}
                                    onTaskEdit={openEdit}
                                    backgroundColor="linear-gradient(135deg, #d1fae5 0%, #f0fdf4 100%)"
                                    borderColor="#6ee7b7"
                                    iconColor="#10b981"
                                    chipColor="success"
                                    animationDelay={550}
                                    taskBorderColor="linear-gradient(90deg, #10b981 0%, #059669 100%)"
                                    users={users}
                                    usersLoaded={usersLoaded}
                                />
                            </Grid>
                        </Grid>
                    </DragDropContext>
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
                users={users}
                usersError={usersError}
            />

            <EditTaskDialog
                open={Boolean(editing)}
                task={editing}
                users={users}
                usersError={usersError}
                onClose={() => setEditing(null)}
                onSave={saveTaskFromDialog}
            />

            <Snackbar open={Boolean(toast)} autoHideDuration={4000} onClose={() => setToast("")}>
                <Alert severity="error" onClose={() => setToast("")} sx={{ width: "100%" }}>
                    {toast}
                </Alert>
            </Snackbar>
        </Box>
    );
}
