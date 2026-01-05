import React from "react";
import { Dialog, DialogTitle, DialogContent, DialogActions, Button, TextField, FormControl, InputLabel, Select, MenuItem, Stack } from "@mui/material";

export function CreateTaskDialog({
                                     open,
                                     onClose,
                                     onSubmit,
                                     taskData,
                                     onTaskDataChange
                                 }: {
    open: boolean;
    onClose: () => void;
    onSubmit: () => void;
    taskData: { title: string; description: string; status: "TODO" | "IN_PROGRESS" | "DONE"; priority: "LOW" | "MEDIUM" | "HIGH" };
    onTaskDataChange: (data: any) => void;
}) {
    return (
        <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth PaperProps={{ sx: { borderRadius: 3 } }}>
            <DialogTitle sx={{ fontWeight: 800, fontSize: "1.5rem" }}>Create New Task</DialogTitle>
            <DialogContent>
                <Stack spacing={3} sx={{ mt: 2 }}>
                    <TextField label="Task Title" value={taskData.title} onChange={(e) => onTaskDataChange({ ...taskData, title: e.target.value })} fullWidth required />
                    <TextField label="Description" value={taskData.description} onChange={(e) => onTaskDataChange({ ...taskData, description: e.target.value })} fullWidth multiline rows={4} />

                    <FormControl fullWidth>
                        <InputLabel>Status</InputLabel>
                        <Select value={taskData.status} onChange={(e) => onTaskDataChange({ ...taskData, status: e.target.value })} label="Status">
                            <MenuItem value="TODO">To Do</MenuItem>
                            <MenuItem value="IN_PROGRESS">In Progress</MenuItem>
                            <MenuItem value="DONE">Done</MenuItem>
                        </Select>
                    </FormControl>

                    <FormControl fullWidth>
                        <InputLabel>Priority</InputLabel>
                        <Select value={taskData.priority} onChange={(e) => onTaskDataChange({ ...taskData, priority: e.target.value })} label="Priority">
                            <MenuItem value="LOW">Low</MenuItem>
                            <MenuItem value="MEDIUM">Medium</MenuItem>
                            <MenuItem value="HIGH">High</MenuItem>
                        </Select>
                    </FormControl>
                </Stack>
            </DialogContent>

            <DialogActions sx={{ p: 3, pt: 2 }}>
                <Button onClick={onClose} sx={{ borderRadius: 2 }}>Cancel</Button>
                <Button onClick={onSubmit} variant="contained" sx={{ borderRadius: 2, px: 3 }}>Create Task</Button>
            </DialogActions>
        </Dialog>
    );
}
