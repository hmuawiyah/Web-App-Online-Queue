import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { FiPlay, FiCheck, FiX } from "react-icons/fi";
import { QueueItem } from "../types";

interface QueueTableProps {
    queues: QueueItem[];
    isLoading: boolean;
    onUpdateStatus: (id: number, status: string) => void;
}

export function QueueTable({ queues, isLoading, onUpdateStatus }: QueueTableProps) {
    const getStatusBadge = (status: string) => {
        switch (status) {
            case "waiting":
                return <Badge className="bg-chart-1 text-black">Waiting</Badge>;
            case "serving":
                return <Badge className="bg-chart-1 text-black">Serving</Badge>;
            case "done":
                return <Badge className="bg-chart-2 text-black">Finished</Badge>;
            case "cancelled":
                return <Badge className="bg-chart-3 text-black">Cancelled</Badge>;
            default:
                return <Badge>{status}</Badge>;
        }
    };

    const formatTime = (dateString: string) => {
        return new Date(dateString).toLocaleTimeString("id-ID", {
            hour: "2-digit",
            minute: "2-digit",
        });
    };

    if (isLoading) {
        return (
            <div className="text-center py-12 text-muted-foreground">
                <div className="animate-spin mb-2 mx-auto h-6 w-6 border-2 border-primary border-t-transparent rounded-full"></div>
                Loading data...
            </div>
        );
    }

    if (queues.length === 0) {
        return (
            <p className="text-center py-12 text-muted-foreground">
                No queue items found
            </p>
        );
    }

    return (
        <div className="overflow-x-auto">
            <Table>
                <TableHeader className="">
                    <TableRow>
                        <TableHead className="pl-4 md:pl-6">No</TableHead>
                        <TableHead>Name</TableHead>
                        <TableHead className="w-28 md:w-32">Status</TableHead>
                        <TableHead className="hidden sm:table-cell w-20 md:w-24">Time</TableHead>
                        <TableHead className="w-32 md:w-40 pr-4 md:pr-6 text-right">Action</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {queues.map((queue) => (
                        <TableRow key={queue.id} className="hover:bg-muted/30 transition-colors">
                            <TableCell className="font-bold text-base md:text-lg pl-4 md:pl-6">
                                {String(queue.number).padStart(3, "0")}
                            </TableCell>
                            <TableCell className="max-w-30 md:max-w-none truncate">
                                <span className="font-medium">{queue.name}</span>
                            </TableCell>
                            <TableCell>{getStatusBadge(queue.status)}</TableCell>
                            <TableCell className="hidden sm:table-cell text-muted-foreground text-sm">
                                {formatTime(queue.created_at)}
                            </TableCell>
                            <TableCell className="pr-4 md:pr-6">
                                <div className="flex justify-end gap-1">
                                    {queue.status === "waiting" && (
                                        <Button
                                            size="sm"
                                            variant="outline"
                                            className="h-8 w-8 p-0 text-secondary border-secondary hover:bg-secondary/10"
                                            title="Serve"
                                            onClick={() => onUpdateStatus(queue.id, "serving")}
                                        >
                                            <FiPlay className="w-4 h-4" />
                                        </Button>
                                    )}
                                    {queue.status === "serving" && (
                                        <Button
                                            size="sm"
                                            variant="outline"
                                            className="h-8 w-8 p-0 text-green-600 border-green-600 hover:bg-green-50"
                                            title="Finish"
                                            onClick={() => onUpdateStatus(queue.id, "done")}
                                        >
                                            <FiCheck className="w-4 h-4" />
                                        </Button>
                                    )}
                                    {(queue.status === "waiting" ||
                                        queue.status === "serving") && (
                                            <Button
                                                size="sm"
                                                variant="outline"
                                                className="h-8 w-8 p-0 text-destructive border-destructive hover:bg-destructive/5"
                                                title="Cancel"
                                                onClick={() => onUpdateStatus(queue.id, "cancelled")}
                                            >
                                                <FiX className="w-4 h-4" />
                                            </Button>
                                        )}
                                </div>
                            </TableCell>
                        </TableRow>
                    ))}
                </TableBody>
            </Table>
        </div>
    );
}
