"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Sidebar } from "./sidebar";
import Footer from "@/components/footer";

export function AdminShell({ children }: { children: React.ReactNode }) {
    const router = useRouter();
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

    const handleLogout = () => {
        localStorage.removeItem("token");
        router.push("/admin/login");
    };

    return (
        <>
            <div className="grid grid-cols-1 lg:grid-cols-[256px_1fr] min-h-screen bg-background text-foreground">
                <Sidebar
                    isMobileMenuOpen={isMobileMenuOpen}
                    setIsMobileMenuOpen={setIsMobileMenuOpen}
                    handleLogout={handleLogout}
                />
                <main className="">
                    <div className="mt-5"></div>
                    {children}
                    <div className="mt-50"></div>
                    <Footer />
                </main>
            </div>
        </>
    );
}
