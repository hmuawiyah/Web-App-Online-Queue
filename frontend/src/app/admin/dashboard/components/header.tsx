import { Button } from "@/components/ui/button";
import { FiRefreshCw } from "react-icons/fi";
import { HeaderProps } from "../types";

export function Header() {
    return (
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6 md:mb-8">
            <h2 className="text-2xl md:text-3xl font-semibold">Dashboard Overview</h2>
            <div className="flex items-center gap-2 w-full sm:w-auto">
            </div>
        </div>
    );
}
