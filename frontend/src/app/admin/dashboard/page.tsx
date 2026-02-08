"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { FiPlay, FiRefreshCw } from "react-icons/fi";

import { Sidebar } from "./components/sidebar";
import { Header } from "./components/header";
import { StatsGrid } from "./components/stats-grid";
import { QueueTable } from "./components/queue-table";
import { ResetDialog } from "./components/reset-dialog";
import { QueueItem, QueueStats, HeaderProps } from "./types";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080";

export default function AdminDashboardPage() {
    const router = useRouter();
    const queryClient = useQueryClient();
    const [resetDialogOpen, setResetDialogOpen] = useState(false);

    useEffect(() => {
        const token = localStorage.getItem("admin_token");
        if (!token) {
            router.push("/admin/login");
        }
    }, [router]);

    const getAuthHeader = () => ({
        Authorization: `Bearer ${localStorage.getItem("admin_token")}`,
        "Content-Type": "application/json",
    });

    const { data, isLoading } = useQuery<QueueItem[]>({
        queryKey: ["admin-queues"],
        queryFn: async () => {
            const res = await fetch(`${API_URL}/api/admin/queue?all=true`, {
                headers: getAuthHeader(),
            });

            if (res.status === 401) {
                handleLogout();
                throw new Error("Unauthorized");
            }

            if (!res.ok) throw new Error("Failed to fetch");
            return res.json();
        },
        refetchInterval: 5000,
    });

    const queues = data ?? [];

    const stats: QueueStats = {
        total: queues.length,
        waiting: queues.filter((q) => q.status === "waiting").length,
        serving: queues.filter((q) => q.status === "serving").length,
        done: queues.filter((q) => q.status === "done").length,
    };

    const currentServing = queues.find((q) => q.status === "serving");

    const callNextMutation = useMutation({
        mutationFn: async () => {
            const res = await fetch(`${API_URL}/api/admin/queue/next`, {
                method: "POST",
                headers: getAuthHeader(),
            });

            if (res.status === 401) {
                handleLogout();
                throw new Error("Unauthorized");
            }

            if (!res.ok) throw new Error("Failed to call next");
            return res.json();
        },
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ["admin-queues"] }),
    });

    const updateStatusMutation = useMutation({
        mutationFn: async ({ id, status }: { id: number; status: string }) => {
            const res = await fetch(`${API_URL}/api/admin/queue/${id}`, {
                method: "PUT",
                headers: getAuthHeader(),
                body: JSON.stringify({ status }),
            });

            if (res.status === 401) {
                handleLogout();
                throw new Error("Unauthorized");
            }

            if (!res.ok) throw new Error("Failed to update");
            return res.json();
        },
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ["admin-queues"] }),
    });

    const resetMutation = useMutation({
        mutationFn: async () => {
            const res = await fetch(`${API_URL}/api/admin/queue/reset`, {
                method: "POST",
                headers: getAuthHeader(),
            });

            if (res.status === 401) {
                handleLogout();
                throw new Error("Unauthorized");
            }

            if (!res.ok) throw new Error("Failed to reset");
            return res.json();
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["admin-queues"] });
            setResetDialogOpen(false);
        },
    });

    const handleLogout = () => {
        localStorage.removeItem("admin_token");
        router.push("/admin/login");
    };

    return (
        <>
            <div className="max-w-6xl mx-auto">
                <Header />

                <StatsGrid stats={stats} currentServing={currentServing} />

                <Button
                    size="lg"
                    className="w-full mb-6 md:mb-8 h-12 md:h-14 text-base md:text-lg font-semibold bg-chart-4 hover:bg-chart-4/85 text-background shadow-md"
                    onClick={() => callNextMutation.mutate()}
                    disabled={callNextMutation.isPending || stats.waiting === 0}
                >
                    <FiPlay className="mr-2" />
                    {callNextMutation.isPending ? "Calling..." : "Call Next"}
                </Button>

                <Card className="bg-gray-100 shadow-sm overflow-hidden gap-4 rounded-xl p-6">
                    <CardHeader className="flex justify-between items-center px-0">
                        <CardTitle className="text-2xl">Queue List</CardTitle>
                        <div className="flex gap-2">
                            <Button
                                variant="outline"
                                className="flex-1 sm:flex-none"
                                onClick={() => queryClient.invalidateQueries({ queryKey: ["admin-queues"] })}
                            >
                                <FiRefreshCw className="mr-2" />
                                Refresh
                            </Button>
                            <Button
                                variant="destructive"
                                className="flex-1 sm:flex-none"
                                onClick={() => setResetDialogOpen(true)}
                            >
                                Reset
                            </Button>
                        </div>
                    </CardHeader>
                    <CardContent className="bg-background rounded-lg shadow-md px-0 py-4">
                        <QueueTable
                            queues={queues}
                            isLoading={isLoading}
                            onUpdateStatus={(id, status) => updateStatusMutation.mutate({ id, status })}
                        />
                    </CardContent>
                </Card>
            </div>
            <ResetDialog
                open={resetDialogOpen}
                onOpenChange={setResetDialogOpen}
                onConfirm={() => resetMutation.mutate()}
                isPending={resetMutation.isPending}
            />
        </>
    );
}
