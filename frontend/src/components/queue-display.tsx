"use client";

import { Card, CardContent } from "@/components/ui/card";
import { useQueueStore } from "@/store/queue-store";

export function QueueDisplay() {
    const {
        currentServing,
        currentServingName,
        totalWaiting,
    } = useQueueStore();

    console.log("QueueDisplay state:", { currentServing });




    return (
        <div className="space-y-6 w-full max-w-md ">

            <Card className="flex items-center justify-end bg-[radial-gradient(ellipse_100.00%_100.00%_at_50.00%_0.00%,#FFECAE_25%,#FFF7DF_100%)] min-h-[200] shadow-md">
                <p className="text-2xl font-medium text-foreground text-center">Current Queue Number</p>
                <CardContent className="text-center">
                    <div className="text-7xl font-medium text-foreground">
                        {currentServing !== null ? String(currentServing).padStart(3, "0") : "___"}
                    </div>
                    {currentServingName && (
                        <p className="mt-2 text-xl font-medium text-foreground">{currentServingName}</p>
                    )}
                    <p className="mt-3 text-sm text-foreground flex items-center justify-center gap-2">
                        {totalWaiting} people waiting
                    </p>
                </CardContent>
            </Card>

        </div>
    );
}
