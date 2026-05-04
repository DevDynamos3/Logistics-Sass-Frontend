"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { Compass, Home, LogOut, Menu, User, Wallet } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import RouteGuard from "@/components/RouteGuard";

const NAV = [
    { label: "Home", href: "/driver", icon: Home, match: (p) => p === "/driver" },
    { label: "Requests", href: "/driver/requests", icon: Compass, match: (p) => p.startsWith("/driver/requests") || p.startsWith("/driver/rides") },
    { label: "Wallet", href: "/driver/wallet", icon: Wallet, match: (p) => p.startsWith("/driver/wallet") },
    { label: "Profile", href: "/driver/profile", icon: User, match: (p) => p.startsWith("/driver/profile") },
];

export default function DriverLayout({ children }) {
    const pathname = usePathname();
    const router = useRouter();
    const { user, logout } = useAuth();
    const [menuOpen, setMenuOpen] = React.useState(false);

    return (
        <RouteGuard requireAuth allowedRoles={["Driver"]}>
            <div className="min-h-screen bg-[#fff7f1] text-neutral-900">
                <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-neutral-200/70 bg-white/95 px-4 backdrop-blur">
                    <button
                        type="button"
                        onClick={() => setMenuOpen((v) => !v)}
                        aria-label="Open menu"
                        className="flex h-9 w-9 items-center justify-center rounded-full text-[#ff6b1a] hover:bg-orange-50"
                    >
                        <Menu size={20} />
                    </button>
                    <Link href="/driver" className="text-lg font-black tracking-tight text-[#ff6b1a]">LoadLink</Link>
                    <Link
                        href="/driver/profile"
                        aria-label="Profile"
                        className="relative h-9 w-9 overflow-hidden rounded-full border-2 border-neutral-200 bg-orange-100"
                    >
                        {user?.profileImage ? (
                            <Image src={user.profileImage} alt="Profile" fill sizes="36px" className="object-cover" />
                        ) : (
                            <span className="flex h-full w-full items-center justify-center text-xs font-bold text-[#ff6b1a]">
                                {user?.name?.[0]?.toUpperCase() || "D"}
                            </span>
                        )}
                    </Link>
                </header>

                {menuOpen && (
                    <div className="fixed inset-0 z-40">
                        <div
                            role="presentation"
                            onClick={() => setMenuOpen(false)}
                            className="absolute inset-0 bg-black/30 backdrop-blur-sm"
                        />
                        <aside className="absolute left-0 top-0 h-full w-72 bg-white p-6 shadow-2xl">
                            <p className="text-xs font-bold uppercase tracking-[0.2em] text-neutral-400">Signed in</p>
                            <p className="mt-1 truncate text-base font-bold">{user?.name || "Driver"}</p>
                            <p className="truncate text-xs text-neutral-500">{user?.email}</p>
                            <nav className="mt-6 space-y-1">
                                {NAV.map((item) => {
                                    const active = item.match(pathname);
                                    const Icon = item.icon;
                                    return (
                                        <Link
                                            key={item.href}
                                            href={item.href}
                                            onClick={() => setMenuOpen(false)}
                                            className={`flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold ${
                                                active ? "bg-[#ff6b1a] text-white" : "text-neutral-700 hover:bg-orange-50"
                                            }`}
                                        >
                                            <Icon size={18} />
                                            {item.label}
                                        </Link>
                                    );
                                })}
                            </nav>
                            <button
                                type="button"
                                onClick={() => {
                                    logout();
                                    router.push("/login");
                                }}
                                className="mt-6 flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold text-red-600 hover:bg-red-50"
                            >
                                <LogOut size={18} /> Log out
                            </button>
                        </aside>
                    </div>
                )}

                <main className="mx-auto w-full max-w-md pb-24">{children}</main>

                <nav className="fixed bottom-0 left-0 right-0 z-30 border-t border-neutral-200 bg-white">
                    <div className="mx-auto grid w-full max-w-md grid-cols-4">
                        {NAV.map((item) => {
                            const active = item.match(pathname);
                            const Icon = item.icon;
                            return (
                                <Link
                                    key={item.href}
                                    href={item.href}
                                    className={`flex flex-col items-center gap-1 py-3 text-[11px] font-semibold ${
                                        active ? "text-[#ff6b1a]" : "text-neutral-400"
                                    }`}
                                >
                                    {active ? (
                                        <span className="flex h-8 w-12 items-center justify-center rounded-full bg-orange-100">
                                            <Icon size={18} />
                                        </span>
                                    ) : (
                                        <Icon size={20} />
                                    )}
                                    <span>{item.label}</span>
                                </Link>
                            );
                        })}
                    </div>
                </nav>
            </div>
        </RouteGuard>
    );
}
