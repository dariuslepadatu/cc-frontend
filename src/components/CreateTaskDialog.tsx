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
    Stack
} from "@mui/material";

export type CreateTaskForm = {
    projectId: string;
    title: string;
    description: string;
    difficulty: number;
    urgency: number;
};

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
    taskData: CreateTaskForm;
    onTaskDataChange: (data: CreateTaskForm) => void;
}) {
    return (
        <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth PaperProps={{ sx: { borderRadius: 3 } }}>
            <DialogTitle sx={{ fontWeight: 800, fontSize: "1.5rem" }}>Create New Task</DialogTitle>

            <DialogContent>
                <Stack spacing={3} sx={{ mt: 2 }}>
                    <TextField
                        label="Project ID (UUID)"
                        value={taskData.projectId}
                        onChange={(e) => onTaskDataChange({ ...taskData, projectId: e.target.value })}
                        fullWidth
                        required
                    />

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

                    <FormControl fullWidth>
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
                <Button onClick={onSubmit} variant="contained" sx={{ borderRadius: 2, px: 3 }}>
                    Create Task
                </Button>
            </DialogActions>
        </Dialog>
    );
}
