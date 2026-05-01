"use client";

import Link from "next/link";
import { ArrowLeft, Filter, Home, Package2, Truck, User, X } from "lucide-react";
import RouteGuard from "@/components/RouteGuard";

export default function CustomerOrderHistoryFiltersPage() {
    return (
        <RouteGuard requireAuth allowedRoles={["Customer"]}>
            <main className="relative min-h-screen bg-[linear-gradient(180deg,#f8fbe9_0%,#f8fafc_35%,#f5f7fb_100%)] pb-28 text-gray-900">
                <header className="sticky top-0 z-20 border-b border-gray-100 bg-white/95 backdrop-blur">
                    <div className="mx-auto flex w-full max-w-3xl items-center justify-between px-4 py-4 md:px-6">
                        <div className="flex items-center gap-3">
                            <Link href="/customer/orders" className="rounded-full p-2 text-green-700 transition hover:bg-green-50">
                                <ArrowLeft size={18} />
                            </Link>
                            <h1 className="text-lg font-bold tracking-tight text-green-700">Order History</h1>
                        </div>
                        <button className="rounded-full p-2 text-green-700 transition hover:bg-green-50">
                            <Filter size={18} />
                        </button>
                    </div>
                </header>

                <div className="mx-auto w-full max-w-3xl space-y-6 px-4 py-6 md:px-6">
                    <section className="grid grid-cols-2 gap-3">
                        <article className="rounded-3xl border border-gray-200 bg-white p-5">
                            <Package2 size={18} className="text-green-700" />
                            <p className="mt-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-gray-500">Active</p>
                            <p className="mt-1 text-3xl font-black">12</p>
                        </article>
                        <article className="rounded-3xl border border-gray-200 bg-white p-5">
                            <Truck size={18} className="text-green-700" />
                            <p className="mt-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-gray-500">In Transit</p>
                            <p className="mt-1 text-3xl font-black">08</p>
                        </article>
                    </section>

                    <section className="space-y-3">
                        <article className="flex items-center justify-between rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
                            <div>
                                <p className="font-bold">ORD-28491-X</p>
                                <p className="text-sm text-gray-500">March 14, 2024</p>
                            </div>
                            <span className="rounded-full bg-green-100 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.08em] text-green-700">
                                Delivered
                            </span>
                        </article>
                        <article className="flex items-center justify-between rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
                            <div>
                                <p className="font-bold">ORD-99012-B</p>
                                <p className="text-sm text-gray-500">March 12, 2024</p>
                            </div>
                            <span className="rounded-full bg-emerald-100 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.08em] text-emerald-700">
                                In Transit
                            </span>
                        </article>
                    </section>
                </div>

                <div className="fixed inset-0 z-30 flex items-end bg-slate-900/30 backdrop-blur-[2px]">
                    <section className="max-h-[86vh] w-full overflow-y-auto rounded-t-[1.6rem] bg-white p-6 shadow-[0_-16px_32px_rgba(0,0,0,0.1)]">
                        <div className="mb-4 flex justify-center">
                            <span className="h-1 w-12 rounded-full bg-gray-300" />
                        </div>

                        <div className="mb-6 flex items-center justify-between">
                            <h2 className="text-2xl font-black tracking-tight">Filter Orders</h2>
                            <Link href="/customer/orders" className="rounded-full p-2 text-gray-500 transition hover:bg-gray-100">
                                <X size={18} />
                            </Link>
                        </div>

                        <section className="mb-6">
                            <p className="mb-3 text-xs font-bold uppercase tracking-[0.12em] text-gray-500">Status</p>
                            <div className="flex flex-wrap gap-2">
                                <button className="rounded-full border border-green-300 bg-green-50 px-4 py-2 text-xs font-bold text-green-700">All</button>
                                <button className="rounded-full bg-gray-100 px-4 py-2 text-xs font-bold text-gray-600">Pending</button>
                                <button className="rounded-full bg-gray-100 px-4 py-2 text-xs font-bold text-gray-600">In Transit</button>
                                <button className="rounded-full bg-gray-100 px-4 py-2 text-xs font-bold text-gray-600">Delivered</button>
                                <button className="rounded-full bg-gray-100 px-4 py-2 text-xs font-bold text-gray-600">Cancelled</button>
                            </div>
                        </section>

                        <section className="mb-6">
                            <p className="mb-3 text-xs font-bold uppercase tracking-[0.12em] text-gray-500">Date Range</p>
                            <div className="grid grid-cols-3 gap-2">
                                <button className="rounded-xl bg-gray-100 py-3 text-xs font-bold text-gray-600">Today</button>
                                <button className="rounded-xl bg-green-600 py-3 text-xs font-bold text-white shadow-lg shadow-green-500/20">Last 7 Days</button>
                                <button className="rounded-xl bg-gray-100 py-3 text-xs font-bold text-gray-600">Custom</button>
                            </div>
                        </section>

                        <section className="mb-6">
                            <p className="mb-3 text-xs font-bold uppercase tracking-[0.12em] text-gray-500">Shipment Type</p>
                            <div className="space-y-2">
                                {[
                                    { label: "Standard", active: true },
                                    { label: "Express", active: false },
                                    { label: "Heavy", active: false },
                                ].map((item) => (
                                    <label
                                        key={item.label}
                                        className={`flex items-center justify-between rounded-xl p-4 ${
                                            item.active ? "bg-gray-100" : "border border-gray-200 bg-white"
                                        }`}
                                    >
                                        <span className="font-semibold">{item.label}</span>
                                        <span
                                            className={`h-5 w-5 rounded-full border-2 ${
                                                item.active ? "border-green-600 bg-green-200" : "border-gray-400"
                                            }`}
                                        />
                                    </label>
                                ))}
                            </div>
                        </section>

                        <div className="flex gap-3 pt-1">
                            <button className="flex-1 rounded-full bg-gray-100 py-4 text-sm font-bold uppercase tracking-[0.1em] text-gray-600">
                                Reset
                            </button>
                            <Link
                                href="/customer/orders"
                                className="flex-[2] rounded-full bg-gradient-to-r from-green-700 to-green-500 py-4 text-center text-sm font-bold uppercase tracking-[0.1em] text-white shadow-xl shadow-green-500/25"
                            >
                                Apply Filters
                            </Link>
                        </div>
                    </section>
                </div>

                <nav className="fixed bottom-0 left-0 right-0 z-40 border-t border-gray-100 bg-white/95 px-2 pb-[calc(1rem+env(safe-area-inset-bottom))] pt-3 backdrop-blur">
                    <div className="mx-auto grid w-full max-w-md grid-cols-4 gap-1">
                        {[
                            { label: "Dashboard", icon: Home, href: "/customer" },
                            { label: "Orders", icon: Package2, href: "/customer/orders", active: true },
                            { label: "Fleet", icon: Truck, href: "/customer/shipment/review" },
                            { label: "Profile", icon: User, href: "/customer/profile/settings" },
                        ].map((item) => (
                            <Link
                                key={item.label}
                                href={item.href}
                                className={`flex flex-col items-center justify-center rounded-xl px-2 py-2 text-[11px] font-semibold ${
                                    item.active ? "text-green-700" : "text-gray-500"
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
