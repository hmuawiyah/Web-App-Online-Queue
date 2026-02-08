"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useQueueStore } from "@/store/queue-store";
import { FiClock, FiUser } from "react-icons/fi";
import { QueueActions } from "./queue-actions";
import { Button } from "./ui/button";
import { useEffect, useRef, useState } from "react";
import { QRCodeSVG } from "qrcode.react";

const ESTIMATED_MINUTES_PER_QUEUE = 3;
const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080";

export function MyQueueTicket() {
    const [origin, setOrigin] = useState<string>("");

    useEffect(() => {
        setOrigin(window.location.origin);
    }, []);

    const {
        myQueueId,
        myName,
        myNumber,
        myStatus,
        myCreatedAt,
        currentServing,
        setMyQueue,
    } = useQueueStore();

    useEffect(() => {
        const fetchCurrentQueue = async () => {
            if (myQueueId && !myCreatedAt) {
                try {
                    const res = await fetch(`${API_URL}/api/queue/${myQueueId}`);
                    if (res.ok) {
                        const data = await res.json();
                        setMyQueue(data.id, data.name, data.number, data.status, data.created_at);
                    }
                } catch (error) {
                    console.error("Failed to fetch queue details:", error);
                }
            }
        };

        fetchCurrentQueue();
    }, [myQueueId, myCreatedAt, setMyQueue]);

    const html2pdfRef = useRef<HTMLDivElement>(null);

    const handleDownloadPDF = async () => {
        if (!html2pdfRef.current) return;

        const opt = {
            margin: 10,
            filename: `ticket-${myNumber}-${myName}.pdf`,
            image: { type: 'jpeg' as const, quality: 0.98 },
            html2canvas: {
                scale: 2,
                useCORS: true,
                onclone: (clonedDoc: Document) => {
                    const elements = clonedDoc.getElementsByTagName('*');
                    for (let i = 0; i < elements.length; i++) {
                        const el = elements[i] as HTMLElement;
                        const style = window.getComputedStyle(el);

                        if (style.color.includes('oklch') || style.color.includes('lab')) {
                            el.style.color = '#1a1a1a';
                        }
                        if (style.backgroundColor.includes('oklch') || style.backgroundColor.includes('lab')) {
                            if (el.classList.contains('bg-amber-50')) {
                                el.style.backgroundColor = '#fffbeb';
                            } else {
                                el.style.backgroundColor = 'transparent';
                            }
                        }
                    }
                }
            },
            jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' as const }
        };

        try {
            const html2pdf = (await import("html2pdf.js")).default;
            html2pdf().from(html2pdfRef.current).set(opt).save();
        } catch (error) {
            console.error("Error generating PDF:", error);
        }
    };

    if (!myQueueId || (myStatus !== "waiting" && myStatus !== "serving")) {
        return null;
    }

    const getStatusBadge = (status: string | null) => {
        if (!status) return null;
        const s = status.toLowerCase();
        if (s === "waiting") return <Badge className="bg-chart-1 text-black">Waiting</Badge>;
        if (s === "serving") return <Badge className="bg-chart-1 text-black">Now Serving</Badge>;
        if (s === "done") return <Badge className="bg-chart-2 text-black">Finished</Badge>;
        if (s === "cancelled") return <Badge className="bg-chart-3 text-black">Cancelled</Badge>;
        return <Badge>{status}</Badge>;
    };

    const estimatedWait =
        (myNumber !== null && currentServing !== null)
            ? Math.max(0, (Number(myNumber) - Number(currentServing) - 1) * ESTIMATED_MINUTES_PER_QUEUE)
            : 0;

    const formatCreatedAt = (dateString: string | null) => {
        if (!dateString) return "---";
        const date = new Date(dateString);
        return date.toLocaleDateString("id-ID", {
            day: "2-digit",
            month: "long",
            year: "numeric",
        }) + " | " + date.toLocaleTimeString("id-ID", {
            hour: "2-digit",
            minute: "2-digit",
            hour12: false
        }).replace(':', '.');
    };

    const verificationUrl = `${origin}/verify/${myQueueId}`;

    return (
        <>
            <Card className="bg-gradient-to-br from-[#FF7B31] via-[#FF8031] to-[#FF9031] p-3 gap-0 w-full" ref={html2pdfRef}>
                <CardHeader className="p-0">
                    <CardTitle className="text-lg font-medium text-background text-center py-4">
                        Your Queue Ticket
                    </CardTitle>
                </CardHeader>
                <CardContent className="p-0 space-y-4">
                    <div className="flex flex-col items-center justify-center bg-[radial-gradient(ellipse_100.00%_100.00%_at_50.00%_0.00%,#FFECAE_25%,#FFF7DF_100%)] text-center rounded-lg py-4 gap-2">
                        <p className="text-sm font-medium text-foreground">Queue Number</p>
                        <div className="text-6xl font-medium text-foreground">
                            {myNumber !== null ? String(myNumber).padStart(3, "0") : "---"}
                        </div>
                        <p className="text-sm font-medium text-foreground">
                            Please wait to be called
                        </p>
                    </div>

                    <div className="flex items-center justify-between p-3 bg-background dark:bg-secondary/15 rounded-lg">
                        <div className="flex items-center gap-3">
                            <div className="p-2 bg-muted rounded-full shadow-sm">
                                <FiUser className="text-foreground" />
                            </div>
                            <div className="text-left">
                                <p className="text-xs text-muted-foreground leading-none mb-1">Name</p>
                                <p className="text-muted-foreground font-semibold text-[15px] leading-none">{myName}</p>
                            </div>
                        </div>
                        {getStatusBadge(myStatus)}
                    </div>

                    <div className="flex flex-col gap-2 items-center justify-center w-full bg-background rounded-lg py-6">
                        <div className="bg-white p-2 rounded-lg shadow-sm">
                            <QRCodeSVG value={verificationUrl} size={150} level="H" />
                        </div>
                        <div className="flex flex-col items-center gap-0.5 mt-2">
                            <p className="text-[10px] text-muted-foreground uppercase tracking-wider font-semibold">Verification link</p>
                            <p className="text-[11px] text-primary font-medium break-all text-center px-4">{verificationUrl}</p>
                        </div>
                        <p className="text-[10px] text-muted-foreground mt-2 italic">Created at {formatCreatedAt(myCreatedAt)}</p>
                    </div>

                    {myStatus === "waiting" && estimatedWait > 0 && (
                        <div className="flex items-center justify-center gap-2 py-2 px-4 bg-amber-50 rounded-full text-amber-700 text-xs font-medium mx-auto w-fit">
                            <FiClock />
                            <span>Estimated Wait: ~{estimatedWait} minutes</span>
                        </div>
                    )}

                    {myStatus === "serving" && (
                        <div className="text-center py-2 bg-background rounded-lg">
                            <p className="text-foreground text-sm">
                                <span className="font-semibold text-chart-4">It's your turn!</span> Please proceed to the counter
                            </p>
                        </div>
                    )}
                </CardContent>
            </Card>
            <div className="flex items-center justify-center gap-2 mt-5 w-full">
                <Button
                    className="w-2/3"
                    variant={'secondary'}
                    onClick={handleDownloadPDF}
                >
                    Download PDF
                </Button>
                <div className="w-1/3">
                    <QueueActions />
                </div>
            </div>
        </>
    );
}
