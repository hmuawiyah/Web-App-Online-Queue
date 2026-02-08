export interface QueueItem {
    id: number;
    number: string;
    name: string;
    status: "waiting" | "serving" | "done" | "cancelled";
    created_at: string;
}

export interface QueueStats {
    total: number;
    waiting: number;
    serving: number;
    done: number;
}

export interface HeaderProps {
    onRefresh: () => void;
    onResetClick: () => void;
}

export interface HeaderProps {
    onRefresh: () => void;
    onResetClick: () => void;
}
