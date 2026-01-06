export type TaskStatus = "NEASIGNAT" | "IN_PROGRES" | "IN_REVIZUIRE" | "TERMINAT";

export type Task = {
    id: string;
    projectId: string;

    title: string;
    description: string;

    difficulty: number;
    urgency: number;

    status: TaskStatus;
    assigneeId: string | null;

    createdAt?: string;
    updatedAt?: string;

    createdByUserId?: string;
    createdByUsername?: string;

    lastModifiedByUserId?: string;
    lastModifiedByUsername?: string;
};

export type CreateTaskRequest = {
    projectId: string;
    title: string;
    description: string;
    difficulty: number;
    urgency: number;
};

export type UpdateTaskRequest = {
    title: string;
    description: string;
    difficulty: number;
    urgency: number;
};
