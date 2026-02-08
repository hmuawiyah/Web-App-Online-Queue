"use client";

import { useEffect, useRef, useCallback } from "react";
import { useQueueStore } from "@/store/queue-store";

const WS_URL = process.env.NEXT_PUBLIC_WS_URL || "ws://localhost:8080/ws";

interface WebSocketMessage {
    type: "queue_update" | "queue_status" | "queue_reset";
    current_number?: number;
    current_name?: string;
    total_waiting?: number;
    queue_id?: number;
    status?: string;
}

export function useWebSocket() {
    const wsRef = useRef<WebSocket | null>(null);
    const reconnectTimeoutRef = useRef<NodeJS.Timeout | null>(null);
    const { setCurrentServing, setConnected, myQueueId, clearMyQueue } = useQueueStore();

    const connect = useCallback(() => {
        if (wsRef.current?.readyState === WebSocket.OPEN) return;

        try {
            const ws = new WebSocket(WS_URL);

            ws.onopen = () => {
                console.log("WebSocket connected");
                setConnected(true);
            };

            ws.onmessage = (event) => {
                try {
                    const data: WebSocketMessage = JSON.parse(event.data);

                    if (data.type === "queue_reset") {
                        clearMyQueue();
                        return;
                    }

                    if (data.type === "queue_update") {
                        setCurrentServing(
                            data.current_number ? String(data.current_number) : null,
                            data.current_name ?? null,
                            data.total_waiting ?? 0
                        );
                    }

                    if (data.type === "queue_status" && data.queue_id === myQueueId) {
                        if (data.status === "cancelled" || data.status === "done") {
                            clearMyQueue();
                        } else {
                            useQueueStore.setState({ myStatus: data.status });
                        }
                    }
                } catch (err) {
                    console.error("Failed to parse WebSocket message:", err);
                }
            };

            ws.onclose = () => {
                console.log("WebSocket disconnected");
                setConnected(false);
                wsRef.current = null;

                // Auto reconnect after 3 seconds
                reconnectTimeoutRef.current = setTimeout(() => {
                    connect();
                }, 3000);
            };

            ws.onerror = (error) => {
                console.error("WebSocket error connecting to " + WS_URL, error);
                ws.close();
            };

            wsRef.current = ws;
        } catch (err) {
            console.error("Failed to connect WebSocket:", err);
        }
    }, [setCurrentServing, setConnected, myQueueId]);

    const disconnect = useCallback(() => {
        if (reconnectTimeoutRef.current) {
            clearTimeout(reconnectTimeoutRef.current);
        }
        if (wsRef.current) {
            wsRef.current.close();
            wsRef.current = null;
        }
    }, []);

    useEffect(() => {
        connect();

        return () => {
            disconnect();
        };
    }, [connect, disconnect]);

    return { connect, disconnect };
}
