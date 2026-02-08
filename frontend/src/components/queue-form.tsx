"use client";

import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { useQueueStore } from "@/store/queue-store";
import { FiUser, FiSend } from "react-icons/fi";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080";

interface QueueResponse {
    id: number;
    number: string;
    name: string;
    status: string;
    created_at: string;
}

export function QueueForm() {
    const [name, setName] = useState("");
    const { setMyQueue, myQueueId } = useQueueStore();

    const takeQueueMutation = useMutation({
        mutationFn: async (name: string): Promise<QueueResponse> => {
            const res = await fetch(`${API_URL}/api/queue`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ name }),
            });
            if (!res.ok) throw new Error("Failed to take queue");
            return res.json();
        },
        onSuccess: (data) => {
            setMyQueue(data.id, data.name, data.number, data.status, data.created_at);
            setName("");
        },
    });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (name.trim()) {
            takeQueueMutation.mutate(name.trim());
        }
    };

    if (myQueueId) return null;

    return (
        <Card className="w-full p-0">
            <CardHeader className="p-0">
                <CardTitle className="text-2xl font-semibold text-center flex gap-2 items-center">
                    {/* <FiUser className="text-primary" /> */}
                    Take a Number
                </CardTitle>
            </CardHeader>
            <CardContent className="p-0">
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="space-y-2">
                        <Label htmlFor="name" className="text-sm font-medium">
                            Full Name
                        </Label>
                        <Input
                            id="name"
                            type="text"
                            placeholder="Enter your name"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            className="h-12"
                            disabled={takeQueueMutation.isPending}
                        />
                    </div>
                    <Button
                        type="submit"
                        className="w-full h-12 text-base text-background font-semibold bg-chart-4 hover:bg-chart-4/85"
                        disabled={!name.trim() || takeQueueMutation.isPending}
                    >
                        {takeQueueMutation.isPending ? (
                            "Processing..."
                        ) : (
                            <>
                                <FiSend className="mr-2" />
                                Take Queue Number
                            </>
                        )}
                    </Button>
                    {takeQueueMutation.isError && (
                        <p className="text-sm text-destructive text-center">
                            Failed to take queue. Please try again.
                        </p>
                    )}
                </form>
            </CardContent>
        </Card>
    );
}
