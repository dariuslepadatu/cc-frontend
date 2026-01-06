import React, { useMemo, useState } from "react";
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
import type { IdentityUser } from "../auth/auth.api";

export type CreateTaskForm = {
    title: string;
    description: string;
    difficulty: number;
    urgency: number;
    assigneeId: string | null;
};

function validateCreate(form: CreateTaskForm) {
    const title = form.title.trim();
    const description = form.description.trim();

    const errors: Partial<Record<keyof CreateTaskForm, string>> = {};

    if (!title) errors.title = "Title is required.";
    else if (title.length < 3) errors.title = "Title must be at least 3 characters.";

    if (!description) errors.description = "Description is required.";
    else if (description.length < 5) errors.description = "Description must be at least 5 characters.";

    if (form.difficulty < 1 || form.difficulty > 5) errors.difficulty = "Difficulty must be between 1 and 5.";
    if (form.urgency < 1 || form.urgency > 5) errors.urgency = "Urgency must be between 1 and 5.";

    return { ok: Object.keys(errors).length === 0, errors };
}

export function CreateTaskDialog({
                                     open,
                                     onClose,
                                     onSubmit,
                                     taskData,
                                     onTaskDataChange,
                                     users,
                                     usersError
                                 }: {
    open: boolean;
    onClose: () => void;
    onSubmit: () => void;
    taskData: CreateTaskForm;
    onTaskDataChange: (data: CreateTaskForm) => void;
    users: IdentityUser[];
    usersError?: string;
}) {
    const [touched, setTouched] = useState(false);

    const validation = useMemo(() => validateCreate(taskData), [taskData]);
    const canSubmit = validation.ok;

    const submit = () => {
        setTouched(true);
        if (!validation.ok) return;
        onSubmit();
    };

    return (
        <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth PaperProps={{ sx: { borderRadius: 3 } }}>
            <DialogTitle sx={{ fontWeight: 800, fontSize: "1.5rem" }}>Create New Task</DialogTitle>

            <DialogContent>
                {usersError && (
                    <Alert severity="warning" sx={{ mt: 2 }}>
                        {usersError}
                    </Alert>
                )}

                {touched && !validation.ok && (
                    <Alert severity="error" sx={{ mt: 2 }}>
                        Please fix the highlighted fields.
                    </Alert>
                )}

                <Stack spacing={3} sx={{ mt: 2 }}>
                    <TextField
                        label="Task Title"
                        value={taskData.title}
                        onChange={(e) => onTaskDataChange({ ...taskData, title: e.target.value })}
                        fullWidth
                        required
                        error={Boolean(touched && validation.errors.title)}
                        helperText={touched ? validation.errors.title : ""}
                    />

                    <TextField
                        label="Description"
                        value={taskData.description}
                        onChange={(e) => onTaskDataChange({ ...taskData, description: e.target.value })}
                        fullWidth
                        required
                        multiline
                        rows={4}
                        error={Boolean(touched && validation.errors.description)}
                        helperText={touched ? validation.errors.description : ""}
                    />

                    <FormControl fullWidth>
                        <InputLabel>Assignee</InputLabel>
                        <Select
                            value={taskData.assigneeId ?? ""}
                            label="Assignee"
                            onChange={(e) =>
                                onTaskDataChange({
                                    ...taskData,
                                    assigneeId: e.target.value ? String(e.target.value) : null
                                })
                            }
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
                            value={taskData.difficulty}
                            onChange={(e) => onTaskDataChange({ ...taskData, difficulty: Number(e.target.value) })}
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
                            value={taskData.urgency}
                            onChange={(e) => onTaskDataChange({ ...taskData, urgency: Number(e.target.value) })}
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
            </DialogContent>

            <DialogActions sx={{ p: 3, pt: 2 }}>
                <Button onClick={onClose} sx={{ borderRadius: 2 }}>
                    Cancel
                </Button>
                <Button onClick={submit} variant="contained" sx={{ borderRadius: 2, px: 3 }} disabled={!canSubmit}>
                    Create Task
                </Button>
            </DialogActions>
        </Dialog>
    );
}
