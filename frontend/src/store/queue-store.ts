import { create } from "zustand";
import { persist } from "zustand/middleware";

export interface QueueItem {
    id: number;
    number: string;
    name: string;
    status: "waiting" | "serving" | "done" | "cancelled";
    created_at: string;
}

interface QueueState {
    // User's queue
    myQueueId: number | null;
    myName: string;
    myNumber: string | null;
    myStatus: string | null;
    myCreatedAt: string | null;

    // Current serving
    currentServing: string | null;
    currentServingName: string | null;
    totalWaiting: number;

    // WebSocket status
    isConnected: boolean;

    // Actions
    setMyQueue: (id: number, name: string, number: string, status: string, createdAt: string) => void;
    clearMyQueue: () => void;
    setCurrentServing: (number: string | null, name: string | null, waiting: number) => void;
    setConnected: (connected: boolean) => void;
}

export const useQueueStore = create<QueueState>()(
    persist(
        (set) => ({
            myQueueId: null,
            myName: "",
            myNumber: null,
            myStatus: null,
            myCreatedAt: null,
            currentServing: null,
            currentServingName: null,
            totalWaiting: 0,
            isConnected: false,

            setMyQueue: (id, name, number, status, createdAt) =>
                set({
                    myQueueId: id,
                    myName: name,
                    myNumber: number,
                    myStatus: status,
                    myCreatedAt: createdAt,
                }),

            clearMyQueue: () =>
                set({
                    myQueueId: null,
                    myName: "",
                    myNumber: null,
                    myStatus: null,
                    myCreatedAt: null,
                }),

            setCurrentServing: (number, name, waiting) =>
                set({
                    currentServing: number,
                    currentServingName: name,
                    totalWaiting: waiting,
                }),

            setConnected: (connected) => set({ isConnected: connected }),
        }),
        {
            name: "queue-storage",
            partialize: (state) => ({
                myQueueId: state.myQueueId,
                myName: state.myName,
                myNumber: state.myNumber,
                myStatus: state.myStatus,
                myCreatedAt: state.myCreatedAt,
            }),
        }
    )
);
