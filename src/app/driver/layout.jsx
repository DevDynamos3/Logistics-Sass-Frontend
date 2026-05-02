"use client";

import React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
    LayoutDashboard,
    User,
    Wallet,
    Bell,
    LogOut,
    Moon,
    Sun,
    ChevronLeft,
    Route,
} from "lucide-react";
import { motion } from "framer-motion";
import { useTheme } from "next-themes";
import { useAuth } from "@/context/AuthContext";
import RouteGuard from "@/components/RouteGuard";

export default function DriverLayout({ children }) {
    const pathname = usePathname();
    const router = useRouter();
    const { logout, user } = useAuth();
    const { theme, setTheme } = useTheme();

    const routes = [
        { label: "Operations", href: "/driver", icon: LayoutDashboard },
        { label: "Requests", href: "/driver/nearby-requests", icon: Bell },
        { label: "Active Ride", href: "/driver/rides/active", icon: Route },
        { label: "Wallet", href: "/driver/wallet", icon: Wallet },
        { label: "Profile", href: "/driver/profile", icon: User },
    ];

    return (
        <RouteGuard requireAuth allowedRoles={["Driver"]}>
            <div className="flex h-screen bg-[linear-gradient(180deg,#f8fbe9_0%,#f8fafc_35%,#f5f7fb_100%)] dark:bg-[linear-gradient(180deg,#050505_0%,#0b1205_22%,#0a0a0a_100%)] font-sans overflow-hidden">
            <aside className="hidden lg:flex w-72 flex-col border-r border-neutral-200 dark:border-neutral-800 bg-white/95 dark:bg-black/95 p-4 m-4 rounded-[32px] shadow-sm h-[calc(100vh-32px)] backdrop-blur-xl">
                <div className="p-4 flex items-center gap-3 mb-8">
                    <div className="w-10 h-10 rounded-xl bg-[#111111] flex items-center justify-center text-[#b7ff64] font-black text-xl shadow-lg shadow-[#8dd43a]/10">
                        F
                    </div>
                    <span className="text-xl font-black tracking-tighter dark:text-white">Fleetra <span className="text-primary-600">Driver</span></span>
                </div>

                <nav className="flex-1 space-y-2">
                    {routes.map((route) => {
                        const isActive = pathname === route.href || pathname.startsWith(`${route.href}/`);
                        return (
                            <Link key={route.href} href={route.href}>
                                <div className={`flex items-center gap-4 px-4 py-4 rounded-2xl transition-all ${isActive ? "bg-[#111111] text-[#b7ff64] shadow-xl shadow-[#8dd43a]/10 translate-x-1" : "text-neutral-500 hover:bg-neutral-100 dark:hover:bg-neutral-900 hover:text-neutral-900 dark:hover:text-white"}`}>
                                    <route.icon size={22} strokeWidth={isActive ? 2.5 : 2} />
                                    <span className="font-bold text-sm tracking-wide">{route.label}</span>
                                </div>
                            </Link>
                        );
                    })}
                </nav>

                <div className="mt-auto pt-4 border-t border-neutral-100 dark:border-neutral-800">
                    <button onClick={logout} className="flex items-center gap-3 w-full px-4 py-4 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/10 rounded-2xl transition-all font-bold text-sm tracking-wide group">
                        <LogOut size={20} className="group-hover:-translate-x-1 transition-transform" />
                        <span>Log Out</span>
                    </button>
                </div>
            </aside>

            <main className="flex-1 flex flex-col min-w-0 h-full relative">
                <header className="h-20 px-4 lg:px-10 flex items-center justify-between sticky top-0 z-30 bg-gray-50/80 dark:bg-neutral-950/80 backdrop-blur-xl">
                    <div className="flex items-center gap-3 lg:hidden">
                        {pathname !== '/driver' && (
                            <button
                                onClick={() => router.back()}
                                className="mr-1 p-2 rounded-full hover:bg-neutral-100 dark:hover:bg-neutral-800 text-neutral-600 dark:text-white"
                            >
                                <ChevronLeft size={20} />
                            </button>
                        )}
                        <div className="w-9 h-9 rounded-xl bg-[#111111] flex items-center justify-center text-[#b7ff64] font-black text-lg shadow-md shadow-[#8dd43a]/10">
                            F
                        </div>
                        <span className="font-black tracking-tight text-lg dark:text-white">
                            {routes.find((r) => pathname === r.href || pathname.startsWith(`${r.href}/`))?.label || "Driver"}
                        </span>
                    </div>

                    <div className="hidden lg:block">
                        <h2 className="text-2xl font-black dark:text-white tracking-tight">
                            {routes.find((r) => pathname === r.href || pathname.startsWith(`${r.href}/`))?.label || "Dashboard"}
                        </h2>
                    </div>

                    <div className="flex items-center gap-3 md:gap-4">
                        <motion.button
                            whileTap={{ scale: 0.95 }}
                            onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
                            className="w-10 h-10 md:w-12 md:h-12 rounded-2xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 flex items-center justify-center text-neutral-500 transition-all shadow-sm"
                        >
                            {theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
                        </motion.button>

                        <div className="hidden rounded-[18px] bg-white px-4 py-3 text-right shadow-sm dark:bg-neutral-900 md:block">
                            <p className="text-[10px] font-black uppercase tracking-widest text-neutral-400">Signed in as</p>
                            <p className="text-sm font-bold dark:text-white">{user?.name || "Driver"}</p>
                        </div>
                    </div>
                </header>

                <div className="flex-1 overflow-y-auto p-4 lg:px-10 pb-28 lg:pb-10 scrollbar-hide">
                    {children}
                </div>

                <div className="lg:hidden fixed bottom-0 left-0 right-0 h-16 bg-white dark:bg-black border-t border-neutral-200 dark:border-neutral-800 flex items-center justify-around z-50">
                    {routes.map((route) => {
                        const isActive = pathname === route.href || pathname.startsWith(`${route.href}/`);
                        return (
                            <Link key={route.href} href={route.href} className="flex-1 h-full flex flex-col items-center justify-center gap-1">
                                <route.icon size={24} strokeWidth={isActive ? 2.5 : 2} className={isActive ? "text-primary-600" : "text-neutral-400 dark:text-neutral-600"} />
                                <span className={`text-[10px] font-bold ${isActive ? "text-primary-600" : "text-neutral-400 dark:text-neutral-600"}`}>
                                    {route.label}
                                </span>
                            </Link>
                        );
                    })}
                </div>
            </main>
            </div>
        </RouteGuard>
    );
}
