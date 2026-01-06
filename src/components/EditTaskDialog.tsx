import React, { useEffect, useState } from "react";
import { Dialog, DialogTitle, DialogContent, DialogActions, Button, TextField, FormControl, InputLabel, Select, MenuItem, Stack } from "@mui/material";
import { Delete } from "@mui/icons-material";
import type { Task } from "../tasks/types";
import { useAuth } from "../auth/AuthContext";
import { authApi } from "../auth/auth.api";

export function EditTaskDialog({
                                   open,
                                   task,
                                   onClose,
                                   onSave,
                                   onDelete,
                                   onTaskChange
                               }: {
    open: boolean;
    task: Task | null;
    onClose: () => void;
    onSave: () => void;
    onDelete: () => void;
    onTaskChange: (task: Task) => void;
}) {
    const { accessToken } = useAuth();
    const [users, setUsers] = useState<Array<{ id: string; username: string; email: string }>>([]);

    useEffect(() => {
        const loadUsers = async () => {
            if (!accessToken) return;
            try {
                const res = await authApi.getUsers(accessToken);

                setUsers(
                    (res.usernames ?? []).map((u) => ({
                        id: u,
                        username: u,
                        email: u
                    }))
                );

            } catch {
                setUsers([]);
            }
        };
        if (open) loadUsers();
    }, [open, accessToken]);

    return (
        <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth PaperProps={{ sx: { borderRadius: 3 } }}>
            <DialogTitle sx={{ fontWeight: 800, fontSize: "1.5rem" }}>Edit Task</DialogTitle>
            <DialogContent>
                {task && (
                    <Stack spacing={3} sx={{ mt: 2 }}>
                        <TextField label="Task Title" value={task.title} onChange={(e) => onTaskChange({ ...task, title: e.target.value })} fullWidth />
                        <TextField label="Description" value={task.description} onChange={(e) => onTaskChange({ ...task, description: e.target.value })} fullWidth multiline rows={4} />

                        <FormControl fullWidth>
                            <InputLabel>Status</InputLabel>
                            <Select value={task.status} onChange={(e) => onTaskChange({ ...task, status: e.target.value as any })} label="Status">
                                <MenuItem value="TODO">To Do</MenuItem>
                                <MenuItem value="IN_PROGRESS">In Progress</MenuItem>
                                <MenuItem value="DONE">Done</MenuItem>
                            </Select>
                        </FormControl>

                        <FormControl fullWidth>
                            <InputLabel>Priority</InputLabel>
                            <Select value={task.priority} onChange={(e) => onTaskChange({ ...task, priority: e.target.value as any })} label="Priority">
                                <MenuItem value="LOW">Low</MenuItem>
                                <MenuItem value="MEDIUM">Medium</MenuItem>
                                <MenuItem value="HIGH">High</MenuItem>
                            </Select>
                        </FormControl>

                        <FormControl fullWidth>
                            <InputLabel>Assignee</InputLabel>
                            <Select
                                value={task.assigneeId ?? ""}
                                onChange={(e) => onTaskChange({ ...task, assigneeId: e.target.value ? String(e.target.value) : null })}
                                label="Assignee"
                            >
                                <MenuItem value="">Unassigned</MenuItem>
                                {users.map((u) => (
                                    <MenuItem key={u.id} value={u.id}>
                                        {u.username} ({u.email})
                                    </MenuItem>
                                ))}
                            </Select>
                        </FormControl>

                        <Button variant="outlined" color="error" startIcon={<Delete />} onClick={onDelete} sx={{ borderRadius: 2 }}>
                            Delete Task
                        </Button>
                    </Stack>
                )}
            </DialogContent>

            <DialogActions sx={{ p: 3, pt: 2 }}>
                <Button onClick={onClose} sx={{ borderRadius: 2 }}>Cancel</Button>
                <Button onClick={onSave} variant="contained" sx={{ borderRadius: 2, px: 3 }}>Save Changes</Button>
            </DialogActions>
        </Dialog>
    );
}
