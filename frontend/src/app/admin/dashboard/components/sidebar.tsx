import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { FiHome, FiLogOut, FiMenu } from "react-icons/fi";
import Link from "next/link";

interface SidebarProps {
    isMobileMenuOpen: boolean;
    setIsMobileMenuOpen: (open: boolean) => void;
    handleLogout: () => void;
}

export function Sidebar({ isMobileMenuOpen, setIsMobileMenuOpen, handleLogout }: SidebarProps) {
    const SidebarContent = () => (
        <div className="flex flex-col h-full py-4">
            <div className="mb-8 px-4">
                <h1 className="text-xl font-semibold">
                    <span className="text-primary">Admin</span> Dashboard
                </h1>
            </div>
            <nav className="flex-1 space-y-2 px-2">
                <Link href="/admin/dashboard" >
                    <Button variant={"default"} className="flex justify-start text-background w-full">
                        <FiHome className="mr-2" />
                        Dashboard
                    </Button>
                </Link>
            </nav>
            <div className="px-2 mt-auto">
                <Button
                    variant="outline"
                    className="w-full justify-start"
                    onClick={handleLogout}
                >
                    <FiLogOut className="mr-2" />
                    Logout
                </Button>
            </div>
        </div>
    );

    return (
        <div>
            {/* Mobile Header */}
            <header className="lg:hidden flex items-center justify-between p-4 bg-gray-100 border-b border-border sticky top-0 z-40">
                <h1 className="text-xl font-semibold">
                    <span className="text-primary">Admin</span> Dashboard
                </h1>
                <Sheet open={isMobileMenuOpen} onOpenChange={setIsMobileMenuOpen}>
                    <SheetTrigger asChild>
                        <Button variant="ghost" size="icon">
                            <FiMenu className="w-6 h-6" />
                        </Button>
                    </SheetTrigger>
                    <SheetContent side="left" className="p-0 w-64">
                        <SidebarContent />
                    </SheetContent>
                </Sheet>
            </header>

            {/* Desktop Sidebar */}
            <aside className="hidden lg:block fixed left-0 top-0 h-full w-64 bg-gray-100 border-r border-border">
                <SidebarContent />
            </aside>
        </div>
    );
}
