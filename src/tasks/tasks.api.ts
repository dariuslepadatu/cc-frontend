import { http } from "../lib/http";
import type { CreateTaskRequest, Task, TaskStatus, UpdateTaskRequest } from "./types";

const TASKS_BASE = import.meta.env.VITE_TASKS_BASE ?? "/api/tasks";

export const tasksApi = {
    getAll(): Promise<Task[]> {
        return http.get<Task[]>(TASKS_BASE);
    },

    getById(id: string): Promise<Task> {
        return http.get<Task>(`${TASKS_BASE}/${id}`);
    },

    create(req: CreateTaskRequest): Promise<Task> {
        return http.post<Task>(TASKS_BASE, req);
    },

    updateDetails(id: string, req: UpdateTaskRequest): Promise<Task> {
        return http.put<Task>(`${TASKS_BASE}/update/${id}`, req);
    },

    setStatus(id: string, status: TaskStatus): Promise<Task> {
        return http.put<Task>(`${TASKS_BASE}/${id}/status`, { status });
    },

    assign(id: string, assigneeId: string): Promise<Task> {
        return http.put<Task>(`${TASKS_BASE}/${id}/assign`, { assigneeId });
    },

    unassign(id: string): Promise<Task> {
        return http.put<Task>(`${TASKS_BASE}/${id}/unassign`, {});
    },

    delete(id: string): Promise<void> {
        return http.delete<void>(`${TASKS_BASE}/${id}`);
    }
};
