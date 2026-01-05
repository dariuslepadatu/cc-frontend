import React from "react";
import { Paper, TextField, InputAdornment, FormControl, InputLabel, Select, MenuItem } from "@mui/material";
import { Search, FilterList } from "@mui/icons-material";
import type { Task } from "../tasks/types";

export function FiltersToolbar({
                                   searchQuery,
                                   onSearchChange,
                                   statusFilter,
                                   onStatusFilterChange
                               }: {
    searchQuery: string;
    onSearchChange: (value: string) => void;
    statusFilter: "ALL" | Task["status"];
    onStatusFilterChange: (value: "ALL" | Task["status"]) => void;
}) {
    return (
        <Paper
            sx={{
                p: 2,
                mb: 4,
                borderRadius: 3,
                display: "flex",
                gap: 2,
                flexWrap: "wrap",
                boxShadow: "0 1px 3px 0 rgb(0 0 0 / 0.1)",
                border: "1px solid #e2e8f0"
            }}
        >
            <TextField
                placeholder="Search tasks..."
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                sx={{ flexGrow: 1, minWidth: 250 }}
                InputProps={{
                    startAdornment: (
                        <InputAdornment position="start">
                            <Search />
                        </InputAdornment>
                    )
                }}
            />

            <FormControl sx={{ minWidth: 180 }}>
                <InputLabel>Filter Status</InputLabel>
                <Select
                    value={statusFilter}
                    onChange={(e) => onStatusFilterChange(e.target.value as any)}
                    label="Filter Status"
                    startAdornment={<FilterList sx={{ ml: 1, mr: -0.5 }} />}
                >
                    <MenuItem value="ALL">All Tasks</MenuItem>
                    <MenuItem value="TODO">To Do</MenuItem>
                    <MenuItem value="IN_PROGRESS">In Progress</MenuItem>
                    <MenuItem value="DONE">Done</MenuItem>
                </Select>
            </FormControl>
        </Paper>
    );
}
