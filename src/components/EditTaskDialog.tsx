import React, { useEffect, useMemo, useState } from "react";
import {
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    Button,
    TextField,
    FormControl,
    InputLabel,
    Select,
    MenuItem,
    Stack,
    Alert
} from "@mui/material";
import type { Task, TaskStatus } from "../tasks/types";
import type { IdentityUser } from "../auth/auth.api";

function validateEdit(t: Task) {
    const title = t.title.trim();
    const description = (t.description ?? "").trim();

    const errors: Partial<Record<"title" | "description" | "difficulty" | "urgency", string>> = {};

    if (!title) errors.title = "Title is required.";
    else if (title.length < 3) errors.title = "Title must be at least 3 characters.";

    if (!description) errors.description = "Description is required.";
    else if (description.length < 5) errors.description = "Description must be at least 5 characters.";

    if (t.difficulty < 1 || t.difficulty > 5) errors.difficulty = "Difficulty must be between 1 and 5.";
    if (t.urgency < 1 || t.urgency > 5) errors.urgency = "Urgency must be between 1 and 5.";

    return { ok: Object.keys(errors).length === 0, errors };
}

export function EditTaskDialog({
                                   open,
                                   task,
                                   users,
                                   usersError,
                                   onClose,
                                   onSave
                               }: {
    open: boolean;
    task: Task | null;
    users: IdentityUser[];
    usersError?: string;
    onClose: () => void;
    onSave: (patch: {
        title: string;
        description: string;
        difficulty: number;
        urgency: number;
        status: TaskStatus;
        assigneeId: string | null;
    }) => void;
}) {
    const [local, setLocal] = useState<Task | null>(task);
    const [touched, setTouched] = useState(false);

    useEffect(() => {
        setLocal(task);
        setTouched(false);
    }, [task]);

    const validation = useMemo(() => (local ? validateEdit(local) : { ok: false, errors: {} }), [local]);
    const canSave = Boolean(local && validation.ok);

    const submit = () => {
        setTouched(true);
        if (!local) return;
        if (!validation.ok) return;

        onSave({
            title: local.title.trim(),
            description: (local.description ?? "").trim(),
            difficulty: local.difficulty,
            urgency: local.urgency,
            status: local.status,
            assigneeId: local.assigneeId ?? null
        });
    };

    return (
        <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth PaperProps={{ sx: { borderRadius: 3 } }}>
            <DialogTitle sx={{ fontWeight: 800, fontSize: "1.5rem" }}>Edit Task</DialogTitle>

            <DialogContent>
                {usersError && (
                    <Alert severity="warning" sx={{ mt: 2 }}>
                        {usersError}
                    </Alert>
                )}

                {touched && local && !validation.ok && (
                    <Alert severity="error" sx={{ mt: 2 }}>
                        Please fix the highlighted fields.
                    </Alert>
                )}

                {local && (
                    <Stack spacing={3} sx={{ mt: 2 }}>
                        <TextField
                            label="Task Title"
                            value={local.title}
                            onChange={(e) => setLocal({ ...local, title: e.target.value })}
                            fullWidth
                            required
                            error={Boolean(touched && validation.errors.title)}
                            helperText={touched ? validation.errors.title : ""}
                        />

                        <TextField
                            label="Description"
                            value={local.description}
                            onChange={(e) => setLocal({ ...local, description: e.target.value })}
                            fullWidth
                            required
                            multiline
                            rows={4}
                            error={Boolean(touched && validation.errors.description)}
                            helperText={touched ? validation.errors.description : ""}
                        />

                        <FormControl fullWidth>
                            <InputLabel>Status</InputLabel>
                            <Select
                                value={local.status}
                                onChange={(e) => setLocal({ ...local, status: e.target.value as TaskStatus })}
                                label="Status"
                            >
                                <MenuItem value="NEASIGNAT">Neasignat</MenuItem>
                                <MenuItem value="IN_PROGRES">In progres</MenuItem>
                                <MenuItem value="IN_REVIZUIRE">In revizuire</MenuItem>
                                <MenuItem value="TERMINAT">Terminat</MenuItem>
                            </Select>
                        </FormControl>

                        <FormControl fullWidth>
                            <InputLabel>Assignee</InputLabel>
                            <Select
                                value={local.assigneeId ?? ""}
                                onChange={(e) => setLocal({ ...local, assigneeId: e.target.value ? String(e.target.value) : null })}
                                label="Assignee"
                            >
                                <MenuItem value="">Unassigned</MenuItem>
                                {users.length === 0 ? (
                                    <MenuItem value="" disabled>
                                        {usersError ? "Users unavailable" : "Loading users…"}
                                    </MenuItem>
                                ) : (
                                    users.map((u) => (
                                        <MenuItem key={u.id} value={u.id}>
                                            {`${u.firstName ?? ""} ${u.lastName ?? ""}`.trim() || u.username}
                                            {u.email ? ` (${u.email})` : ""}
                                        </MenuItem>
                                    ))
                                )}
                            </Select>
                        </FormControl>

                        <FormControl fullWidth error={Boolean(touched && validation.errors.difficulty)}>
                            <InputLabel>Difficulty</InputLabel>
                            <Select
                                value={local.difficulty}
                                onChange={(e) => setLocal({ ...local, difficulty: Number(e.target.value) })}
                                label="Difficulty"
                            >
                                {[1, 2, 3, 4, 5].map((n) => (
                                    <MenuItem key={n} value={n}>
                                        {n}
                                    </MenuItem>
                                ))}
                            </Select>
                        </FormControl>

                        <FormControl fullWidth error={Boolean(touched && validation.errors.urgency)}>
                            <InputLabel>Urgency</InputLabel>
                            <Select
                                value={local.urgency}
                                onChange={(e) => setLocal({ ...local, urgency: Number(e.target.value) })}
                                label="Urgency"
                            >
                                {[1, 2, 3, 4, 5].map((n) => (
                                    <MenuItem key={n} value={n}>
                                        {n}
                                    </MenuItem>
                                ))}
                            </Select>
                        </FormControl>
                    </Stack>
                )}
            </DialogContent>

            <DialogActions sx={{ p: 3, pt: 2 }}>
                <Button onClick={onClose} sx={{ borderRadius: 2 }}>
                    Cancel
                </Button>
                <Button onClick={submit} variant="contained" sx={{ borderRadius: 2, px: 3 }} disabled={!canSave}>
                    Save Changes
                </Button>
            </DialogActions>
        </Dialog>
    );
}
