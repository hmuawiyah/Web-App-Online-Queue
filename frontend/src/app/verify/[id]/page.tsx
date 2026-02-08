"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { FiCheckCircle, FiClock, FiUser, FiCalendar, FiAlertCircle } from "react-icons/fi";
import { Skeleton } from "@/components/ui/skeleton";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080";

interface TicketData {
    id: number;
    number: string;
    name: string;
    status: string;
    created_at: string;
}

export default function VerifyTicketPage() {
    const params = useParams();
    const id = params?.id;
    const [ticket, setTicket] = useState<TicketData | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const fetchTicket = async () => {
            if (!id) return;
            try {
                setLoading(true);
                const res = await fetch(`${API_URL}/api/queue/${id}`);
                if (res.ok) {
                    const data = await res.json();
                    setTicket(data);
                } else {
                    setError("Ticket not found or invalid.");
                }
            } catch (err) {
                console.error("Error fetching ticket:", err);
                setError("Failed to verify ticket. Please try again later.");
            } finally {
                setLoading(false);
            }
        };

        fetchTicket();
    }, [id]);

    const getStatusBadge = (status: string | null) => {
        if (!status) return null;
        const s = status.toLowerCase();
        if (s === "waiting") return <Badge className="bg-amber-100 text-amber-700 border-amber-200">Waiting</Badge>;
        if (s === "serving") return <Badge className="bg-green-100 text-green-700 border-green-200">Now Serving</Badge>;
        if (s === "done") return <Badge className="bg-blue-100 text-blue-700 border-blue-200">Finished</Badge>;
        if (s === "cancelled") return <Badge className="bg-red-100 text-red-700 border-red-200">Cancelled</Badge>;
        return <Badge>{status}</Badge>;
    };

    const formatCreatedAt = (dateString: string | null) => {
        if (!dateString) return "---";
        const date = new Date(dateString);
        return date.toLocaleDateString("id-ID", {
            day: "2-digit",
            month: "long",
            year: "numeric",
        }) + " " + date.toLocaleTimeString("id-ID", {
            hour: "2-digit",
            minute: "2-digit"
        });
    };

    return (
        <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
            <Card className="max-w-md w-full shadow-lg border-t-4 border-t-primary">
                <CardHeader className="text-center pb-2">
                    <div className="flex justify-center mb-4">
                        {error ? (
                            <div className="p-3 bg-red-100 rounded-full">
                                <FiAlertCircle className="text-red-600 text-3xl" />
                            </div>
                        ) : loading ? (
                            <Skeleton className="w-16 h-16 rounded-full" />
                        ) : (
                            <div className="p-3 bg-green-100 rounded-full">
                                <FiCheckCircle className="text-green-600 text-3xl" />
                            </div>
                        )}
                    </div>
                    <CardTitle className="text-2xl font-bold">
                        {loading ? "Verifying..." : error ? "Verification Failed" : "Ticket Verified"}
                    </CardTitle>
                    {!loading && !error && (
                        <p className="text-muted-foreground text-sm">Authentic Ticket from Queue System</p>
                    )}
                </CardHeader>

                <CardContent className="pt-4 space-y-6">
                    {loading ? (
                        <div className="space-y-4">
                            <Skeleton className="h-20 w-full" />
                            <Skeleton className="h-12 w-full" />
                            <Skeleton className="h-12 w-full" />
                        </div>
                    ) : error ? (
                        <div className="text-center py-8">
                            <p className="text-red-500 font-medium">{error}</p>
                            <p className="text-sm text-gray-500 mt-2">The ticket ID might be incorrect or has been removed from the system.</p>
                        </div>
                    ) : ticket && (
                        <>
                            <div className="bg-primary/5 rounded-xl p-6 flex flex-col items-center border border-primary/10">
                                <span className="text-sm font-medium text-primary uppercase tracking-wider mb-1">Queue Number</span>
                                <span className="text-5xl font-bold text-primary">{ticket.number.padStart(3, "0")}</span>
                                <div className="mt-4">
                                    {getStatusBadge(ticket.status)}
                                </div>
                            </div>

                            <div className="grid gap-4">
                                <div className="flex items-center gap-3 p-3 bg-white border rounded-lg">
                                    <div className="p-2 bg-gray-50 rounded-lg">
                                        <FiUser className="text-gray-500" />
                                    </div>
                                    <div>
                                        <p className="text-[10px] text-gray-400 uppercase font-bold leading-none mb-1">Customer Name</p>
                                        <p className="font-semibold text-gray-700">{ticket.name}</p>
                                    </div>
                                </div>

                                <div className="flex items-center gap-3 p-3 bg-white border rounded-lg">
                                    <div className="p-2 bg-gray-50 rounded-lg">
                                        <FiCalendar className="text-gray-500" />
                                    </div>
                                    <div>
                                        <p className="text-[10px] text-gray-400 uppercase font-bold leading-none mb-1">Created At</p>
                                        <p className="font-semibold text-gray-700">{formatCreatedAt(ticket.created_at)}</p>
                                    </div>
                                </div>
                            </div>

                            <div className="text-center pt-4 border-t border-dashed">
                                <p className="text-[10px] text-gray-400 uppercase tracking-[0.2em]">Verification Signature</p>
                                <p className="text-[11px] font-mono text-gray-500 mt-1 truncate">QT-VER-{ticket.id}-{new Date(ticket.created_at).getTime()}</p>
                            </div>
                        </>
                    )}
                </CardContent>
            </Card>
        </div>
    );
}
