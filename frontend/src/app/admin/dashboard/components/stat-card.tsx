import { Card, CardContent } from "@/components/ui/card";
import { ReactNode } from "react";

interface StatCardProps {
    title: string;
    value: string | number;
    icon: ReactNode;
    iconBgClassName: string;
    iconClassName: string;
    className?: string;
}

export function StatCard({
    title,
    value,
    icon,
    iconBgClassName,
    iconClassName,
    className,
}: StatCardProps) {
    return (
        <Card className={`shadow-sm ${className}`}>
            <CardContent className="p-4 md:p-6">
                <div className="flex items-center gap-4">
                    <div className={`p-3 rounded-lg ${iconBgClassName}`}>
                        <div className={iconClassName}>{icon}</div>
                    </div>
                    <div>
                        <p className="text-xs md:text-sm text-muted-foreground font-medium">{title}</p>
                        <p className="text-xl md:text-2xl font-bold">{value}</p>
                    </div>
                </div>
            </CardContent>
        </Card>
    );
}
