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
    const [error, setError] = useState<string>("");

    useEffect(() => {
        setLocal(task);
        setError("");
    }, [task]);

    const canSave = useMemo(() => {
        return Boolean(
            local &&
            local.title.trim().length > 0 &&
            local.description.trim().length > 0 &&
            local.difficulty >= 1 &&
            local.difficulty <= 5 &&
            local.urgency >= 1 &&
            local.urgency <= 5
        );
    }, [local]);

    const submit = () => {
        if (!local) return;

        if (!canSave) {
            setError("Please fill in all required fields. Difficulty/Urgency must be between 1 and 5.");
            return;
        }

        onSave({
            title: local.title,
            description: local.description,
            difficulty: local.difficulty,
            urgency: local.urgency,
            status: local.status,
            assigneeId: local.assigneeId ?? null
        });
    };

    return (
        <Dialog
            open={open}
            onClose={onClose}
            maxWidth="sm"
            fullWidth
            PaperProps={{ sx: { borderRadius: 3 } }}
        >
            <DialogTitle sx={{ fontWeight: 800, fontSize: "1.5rem" }}>
                Edit Task
            </DialogTitle>

            <DialogContent>
                {error && (
                    <Alert severity="error" sx={{ mt: 2 }}>
                        {error}
                    </Alert>
                )}
                {usersError && (
                    <Alert severity="warning" sx={{ mt: 2 }}>
                        {usersError}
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
                        />

                        <TextField
                            label="Description"
                            value={local.description}
                            onChange={(e) => setLocal({ ...local, description: e.target.value })}
                            fullWidth
                            required
                            multiline
                            rows={4}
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
                                onChange={(e) =>
                                    setLocal({
                                        ...local,
                                        assigneeId: e.target.value ? String(e.target.value) : null
                                    })
                                }
                                label="Assignee"
                            >
                                <MenuItem value="">Unassigned</MenuItem>
                                {users.map((u) => (
                                    <MenuItem key={u.id} value={u.id}>
                                        {u.username}
                                        {u.email ? ` (${u.email})` : ""}
                                    </MenuItem>
                                ))}
                            </Select>
                        </FormControl>

                        <FormControl fullWidth>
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

                        <FormControl fullWidth>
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
                <Button
                    onClick={submit}
                    variant="contained"
                    sx={{ borderRadius: 2, px: 3 }}
                    disabled={!canSave}
                >
                    Save Changes
                </Button>
            </DialogActions>
        </Dialog>
    );
}
