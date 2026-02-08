"use client";

import { useMutation } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog";
import { useQueueStore } from "@/store/queue-store";
import { FiX } from "react-icons/fi";
import { useState } from "react";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080";

export function QueueActions() {
    const [open, setOpen] = useState(false);
    const { myQueueId, myStatus, clearMyQueue } = useQueueStore();

    console.log("QueueActions state:", { myQueueId, myStatus });

    const cancelMutation = useMutation({
        mutationFn: async () => {
            const res = await fetch(`${API_URL}/api/queue/${myQueueId}`, {
                method: "DELETE",
            });
            if (!res.ok) throw new Error("Failed to cancel queue");
            return res.json();
        },
        onSuccess: () => {
            clearMyQueue();
            setOpen(false);
        },
    });

    if (!myQueueId) return null;

    const status = myStatus?.toLowerCase();
    if (status === "done" || status === "cancelled") {
        return null;
    }

    return (
        <div className="w-full max-w-md">
            <Dialog open={open} onOpenChange={setOpen}>
                <DialogTrigger asChild>
                    <Button
                        variant="destructiveOutline"
                        className="w-full"
                    >
                        <FiX className="" />
                        Cancel
                    </Button>
                </DialogTrigger>
                <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle>Cancel Queue?</DialogTitle>
                        <DialogDescription>
                            Are you sure you want to cancel your queue?
                            You will need to take a new number
                            if you want to queue again.
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter className="flex flex-row gap-2">
                        <Button onClick={() => setOpen(false)}>
                            No
                        </Button>
                        <Button
                            variant="destructiveOutline"
                            onClick={() => cancelMutation.mutate()}
                            disabled={cancelMutation.isPending}
                        >
                            {cancelMutation.isPending ? "Cancelling..." : "Yes, Cancel"}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
}
