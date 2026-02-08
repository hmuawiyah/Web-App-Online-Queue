import { StatCard } from "./stat-card";
import { FiUsers, FiClock, FiPlay, FiCheckCircle } from "react-icons/fi";
import { QueueStats, QueueItem } from "../types";

interface StatsGridProps {
    stats: QueueStats;
    currentServing?: QueueItem;
}

export function StatsGrid({ stats, currentServing }: StatsGridProps) {
    return (
        <div className="bg-gray-100 grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 p-6 rounded-xl gap-4 mb-6 md:mb-8">
            <StatCard
                title="Total"
                value={stats.total}
                icon={<FiUsers className="w-6 h-6 text-primary" />}
                iconBgClassName="bg-primary/10"
                iconClassName=""
            />
            <StatCard
                title="Waiting"
                value={stats.waiting}
                icon={<FiClock className="w-6 h-6 text-amber-600" />}
                iconBgClassName="bg-amber-100"
                iconClassName=""
            />
            <StatCard
                title="Serving"
                value={currentServing ? String(currentServing.number).padStart(3, "0") : "---"}
                icon={<FiPlay className="w-6 h-6 text-secondary" />}
                iconBgClassName="bg-blue-100"
                iconClassName="text-secondary"
            />
            <StatCard
                title="Finished"
                value={stats.done}
                icon={<FiCheckCircle className="w-6 h-6 text-green-600" />}
                iconBgClassName="bg-green-100"
                iconClassName=""
            />
        </div>
    );
}
