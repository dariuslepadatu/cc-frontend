import React from "react";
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
    return (
        <Dialog
            open={open}
            onClose={onClose}
            maxWidth="sm"
            fullWidth
            PaperProps={{ sx: { borderRadius: 3 } }}
        >
            <DialogTitle sx={{ fontWeight: 800, fontSize: "1.5rem" }}>
                Create New Task
            </DialogTitle>

            <DialogContent>
                {usersError && (
                    <Alert severity="warning" sx={{ mt: 2 }}>
                        {usersError}
                    </Alert>
                )}

                <Stack spacing={3} sx={{ mt: 2 }}>
                    <TextField
                        label="Task Title"
                        value={taskData.title}
                        onChange={(e) => onTaskDataChange({ ...taskData, title: e.target.value })}
                        fullWidth
                        required
                    />

                    <TextField
                        label="Description"
                        value={taskData.description}
                        onChange={(e) => onTaskDataChange({ ...taskData, description: e.target.value })}
                        fullWidth
                        required
                        multiline
                        rows={4}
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
                            value={taskData.difficulty}
                            onChange={(e) =>
                                onTaskDataChange({ ...taskData, difficulty: Number(e.target.value) })
                            }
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
                            value={taskData.urgency}
                            onChange={(e) =>
                                onTaskDataChange({ ...taskData, urgency: Number(e.target.value) })
                            }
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
                <Button onClick={onSubmit} variant="contained" sx={{ borderRadius: 2, px: 3 }}>
                    Create Task
                </Button>
            </DialogActions>
        </Dialog>
    );
}
