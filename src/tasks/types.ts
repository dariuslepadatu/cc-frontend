export type TaskStatus = "TODO" | "IN_PROGRESS" | "DONE";
export type TaskPriority = "LOW" | "MEDIUM" | "HIGH";

export type Task = {
    id: string;
    title: string;
    description: string;
    status: TaskStatus;
    priority: TaskPriority;
    assigneeId: string | null;
    assigneeUsername: string | null;
    createdByUsername?: string;
    createdAt?: string;
    updatedAt?: string;
};

export type CreateTaskRequest = {
    title: string;
    description: string;
    status: TaskStatus;
    priority: TaskPriority;
    assigneeId?: string;
};

export type UpdateTaskRequest = {
    title?: string;
    description?: string;
    priority?: TaskPriority;
};
