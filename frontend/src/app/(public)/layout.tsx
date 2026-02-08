import type { Metadata } from "next";
import { Poppins } from "next/font/google";
import "../globals.css";
import { Providers } from "@/components/providers";
import { ThemeProvider } from "next-themes";
import Header from "@/components/header";
import Link from "next/link";

const poppins = Poppins({
    variable: "--font-poppins",
    subsets: ["latin"],
    weight: ["300", "400", "500", "600", "700"],
});

export const metadata: Metadata = {
    title: "Online Queue",
    description: "Online Queue System - Take your queue number easily",
};

export default function RootLayout({
    children,
}: Readonly<{
    children: React.ReactNode;
}>) {
    return (
        <html lang="id" className="h-full" suppressHydrationWarning>
            <body className={`${poppins.variable} font-sans antialiased min-h-screen flex flex-col justify-between`}>
                <ThemeProvider attribute="class" defaultTheme="system">
                    <Header />
                    <Providers>{children}</Providers>
                </ThemeProvider>
            </body>
        </html>
    );
}
