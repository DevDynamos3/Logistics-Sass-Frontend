"use client";

import { Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { AlertTriangle, ArrowLeft, Home, MapPin, Truck, User } from "lucide-react";
import RouteGuard from "@/components/RouteGuard";

function CustomerDeleteAddressContent() {
    const searchParams = useSearchParams();
    const addressName = searchParams.get("name") || "Regional Distribution Center Hub";
    const addressLine = searchParams.get("line") || "4402 Logistics Blvd, Block C, Austin TX";

    return (
        <RouteGuard requireAuth allowedRoles={["Customer"]}>
            <main className="relative min-h-screen overflow-hidden bg-[linear-gradient(180deg,#f8fbe9_0%,#f8fafc_35%,#f5f7fb_100%)] text-gray-900">
                <div className="fixed inset-0 z-0 blur-sm grayscale-[0.2] opacity-50">
                    <header className="sticky top-0 border-b border-gray-100 bg-white/90 px-4 py-4 backdrop-blur md:px-6">
                        <div className="mx-auto flex w-full max-w-5xl items-center justify-between">
                            <div className="flex items-center gap-3">
                                <ArrowLeft size={18} className="text-green-700" />
                                <h1 className="font-semibold text-green-700">Manage Addresses</h1>
                            </div>
                        </div>
                    </header>
                    <div className="mx-auto w-full max-w-5xl space-y-6 px-4 py-6 md:px-6">
                        <div className="h-12 rounded-xl bg-gray-200" />
                        <div className="grid gap-4 md:grid-cols-2">
                            <article className="rounded-2xl border border-gray-200 bg-white p-5">
                                <div className="mb-3 h-10 w-10 rounded-full bg-green-100" />
                                <div className="h-4 w-3/4 rounded bg-gray-200" />
                                <div className="mt-2 h-3 w-1/2 rounded bg-gray-100" />
                            </article>
                            <article className="rounded-2xl border-2 border-green-200 bg-white p-5 shadow-sm">
                                <div className="mb-3 h-10 w-10 rounded-full bg-green-100" />
                                <div className="h-4 w-2/3 rounded bg-gray-200" />
                                <div className="mt-2 h-3 w-1/3 rounded bg-gray-100" />
                            </article>
                        </div>
                    </div>
                </div>

                <div className="fixed inset-0 z-30 flex items-end justify-center bg-slate-900/30 backdrop-blur-[2px] md:items-center">
                    <section className="relative w-full max-w-2xl rounded-t-[2rem] bg-white shadow-[0_32px_64px_rgba(0,0,0,0.15)] md:rounded-3xl">
                        <div className="h-1.5 w-full bg-gradient-to-r from-green-700 via-green-500 to-green-700" />
                        <div className="px-6 pb-8 pt-10 md:px-10">
                            <div className="mb-6 flex flex-col items-center text-center">
                                <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-red-100 text-red-600">
                                    <AlertTriangle size={28} />
                                </div>
                                <h2 className="text-3xl font-black tracking-tight">Delete Address?</h2>
                                <p className="mt-2 max-w-xl text-sm leading-relaxed text-gray-600">
                                    Are you sure you want to remove this address? Any scheduled shipments to this location will not be affected, but the
                                    address will be removed from your saved list.
                                </p>
                            </div>

                            <article className="mb-6 flex items-center gap-3 rounded-xl border border-gray-100 bg-gray-50 p-4">
                                <span className="rounded-lg bg-gray-200 p-2 text-gray-600">
                                    <MapPin size={16} />
                                </span>
                                <div className="flex-1">
                                    <p className="text-sm font-bold">{addressName}</p>
                                    <p className="text-xs text-gray-500">{addressLine}</p>
                                </div>
                            </article>

                            <div className="space-y-2">
                                <Link
                                    href="/customer/addresses/saved?deleted=true"
                                    className="inline-flex w-full items-center justify-center rounded-xl bg-gradient-to-r from-green-700 to-green-500 py-4 text-sm font-bold text-white shadow-lg shadow-green-500/25"
                                >
                                    Delete Address
                                </Link>
                                <Link
                                    href="/customer/addresses/saved"
                                    className="inline-flex w-full items-center justify-center rounded-xl py-4 text-sm font-semibold text-gray-700 transition hover:bg-gray-100"
                                >
                                    Keep Address
                                </Link>
                            </div>
                        </div>
                        <div className="absolute left-1/2 top-2 h-1 w-12 -translate-x-1/2 rounded-full bg-gray-300 md:hidden" />
                    </section>
                </div>

                <nav className="fixed bottom-0 left-0 right-0 z-40 border-t border-gray-100 bg-white/90 px-2 pb-[calc(1rem+env(safe-area-inset-bottom))] pt-3 backdrop-blur">
                    <div className="mx-auto grid w-full max-w-md grid-cols-4 gap-1">
                        {[
                            { label: "Home", icon: Home, href: "/customer" },
                            { label: "Track", icon: Truck, href: "/customer/track/SHP-9821-XL" },
                            { label: "Addresses", icon: MapPin, href: "/customer/addresses", active: true },
                            { label: "Profile", icon: User, href: "/customer/profile/settings" },
                        ].map((item) => (
                            <Link
                                key={item.label}
                                href={item.href}
                                className={`flex flex-col items-center justify-center rounded-xl px-2 py-2 text-[11px] font-semibold ${
                                    item.active ? "bg-green-50 text-green-700" : "text-gray-500"
                                }`}
                            >
                                <item.icon size={16} />
                                <span className="mt-1">{item.label}</span>
                            </Link>
                        ))}
                    </div>
                </nav>
            </main>
        </RouteGuard>
    );
}

export default function CustomerDeleteAddressPage() {
    return (
        <Suspense fallback={null}>
            <CustomerDeleteAddressContent />
        </Suspense>
    );
}
