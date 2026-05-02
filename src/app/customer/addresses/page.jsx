"use client";

import Link from "next/link";
import { ArrowLeft, Edit, Home, MapPin, Search, Truck, User } from "lucide-react";
import RouteGuard from "@/components/RouteGuard";

export default function CustomerSavedAddressesPage() {
    return (
        <RouteGuard requireAuth allowedRoles={["Customer"]}>
            <main className="min-h-screen bg-[linear-gradient(180deg,#f8fbe9_0%,#f8fafc_35%,#f5f7fb_100%)] pb-28 text-gray-900">
                <header className="sticky top-0 z-20 border-b border-gray-100 bg-white/95 backdrop-blur">
                    <div className="mx-auto flex w-full max-w-5xl items-center justify-between px-4 py-4 md:px-6">
                        <div className="flex items-center gap-3">
                            <Link href="/customer/profile/settings" className="rounded-full p-2 text-green-700 transition hover:bg-green-50">
                                <ArrowLeft size={18} />
                            </Link>
                            <h1 className="text-2xl font-black tracking-tight">Saved Addresses</h1>
                        </div>
                        <span className="text-lg font-black tracking-tight text-green-700">FLEETRA</span>
                    </div>
                </header>

                <div className="mx-auto w-full max-w-5xl space-y-6 px-4 py-6 md:px-6">
                    <section className="grid grid-cols-1 items-end gap-6 md:grid-cols-12">
                        <div className="md:col-span-8">
                            <p className="mb-2 text-xs font-bold uppercase tracking-[0.12em] text-green-700">Logistic Hubs</p>
                            <h2 className="text-4xl font-black leading-tight tracking-tight md:text-5xl">
                                Precision
                                <br />
                                Location Management
                            </h2>
                        </div>
                        <p className="text-sm text-gray-500 md:col-span-4 md:text-right">
                            Streamline your fleet operations by defining exact geofenced delivery nodes.
                        </p>
                    </section>

                    <section className="grid grid-cols-1 gap-6 lg:grid-cols-3">
                        <article className="relative min-h-[320px] overflow-hidden rounded-2xl bg-gray-100 lg:col-span-1">
                            <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,_rgba(34,197,94,0.25),_transparent_45%)]" />
                            <div className="absolute bottom-4 left-4 right-4 rounded-xl border border-white/40 bg-white/85 p-4 backdrop-blur">
                                <div className="mb-3 flex items-center gap-2">
                                    <span className="rounded-full bg-green-100 p-2 text-green-700">
                                        <MapPin size={14} />
                                    </span>
                                    <div>
                                        <p className="text-[10px] font-bold uppercase tracking-[0.08em] text-gray-500">Pin Verification</p>
                                        <p className="text-sm font-bold">Select on Map</p>
                                    </div>
                                </div>
                                <button className="w-full rounded-lg bg-gray-100 py-2 text-xs font-bold">ADJUST PRECISION PIN</button>
                            </div>
                        </article>

                        <section className="space-y-5 lg:col-span-2">
                            <article className="rounded-2xl bg-gray-100 p-6">
                                <p className="mb-3 text-xs font-bold uppercase tracking-[0.1em] text-gray-500">Address Nickname</p>
                                <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                                    <button className="rounded-lg bg-green-100 px-3 py-3 text-sm font-bold text-green-700">Home</button>
                                    <button className="rounded-lg bg-white px-3 py-3 text-sm font-bold text-gray-600">Office</button>
                                    <button className="rounded-lg bg-white px-3 py-3 text-sm font-bold text-gray-600">Warehouse</button>
                                    <input
                                        placeholder="Custom..."
                                        className="rounded-lg border-0 bg-white px-3 py-3 text-sm outline-none ring-0 transition focus:ring-2 focus:ring-green-200"
                                    />
                                </div>
                            </article>

                            <section className="space-y-3">
                                <div>
                                    <label className="mb-2 block text-xs font-bold uppercase tracking-[0.1em] text-gray-500">Full Delivery Address</label>
                                    <div className="relative">
                                        <Search size={14} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                                        <input
                                            placeholder="Search for building, street, or area..."
                                            className="w-full rounded-lg border-0 bg-gray-100 py-3 pl-10 pr-3 text-sm outline-none ring-0 transition focus:bg-white focus:ring-2 focus:ring-green-200"
                                        />
                                    </div>
                                </div>

                                <div className="grid gap-3 md:grid-cols-2">
                                    <div>
                                        <label className="mb-2 block text-xs font-bold uppercase tracking-[0.1em] text-gray-500">Suite / Floor / Unit</label>
                                        <input
                                            placeholder="e.g. Apt 4B, Floor 12"
                                            className="w-full rounded-lg border-0 bg-gray-100 px-3 py-3 text-sm outline-none ring-0 transition focus:bg-white focus:ring-2 focus:ring-green-200"
                                        />
                                    </div>
                                    <div className="flex items-end">
                                        <div className="flex w-full items-center justify-between rounded-lg bg-gray-100 px-4 py-3">
                                            <span className="text-sm font-semibold text-gray-600">Set as Default</span>
                                            <span className="h-6 w-11 rounded-full bg-green-600" />
                                        </div>
                                    </div>
                                </div>

                                <div>
                                    <label className="mb-2 block text-xs font-bold uppercase tracking-[0.1em] text-gray-500">Special Delivery Instructions</label>
                                    <textarea
                                        rows={3}
                                        placeholder="Gate codes, proximity to landmarks, or site access protocols..."
                                        className="w-full resize-none rounded-lg border-0 bg-gray-100 px-3 py-3 text-sm outline-none ring-0 transition focus:bg-white focus:ring-2 focus:ring-green-200"
                                    />
                                </div>

                                <div className="flex items-center justify-between pt-2">
                                    <button className="rounded-lg px-3 py-2 text-sm font-bold text-red-600 transition hover:bg-red-50">DISCARD</button>
                                    <button className="rounded-xl bg-gradient-to-r from-green-700 to-green-500 px-6 py-3 text-sm font-bold text-white shadow-lg shadow-green-500/25">
                                        SAVE ADDRESS
                                    </button>
                                </div>
                            </section>
                        </section>
                    </section>

                    <section className="space-y-3">
                        <h3 className="text-xs font-black uppercase tracking-[0.2em] text-gray-500">Recently Added Nodes</h3>
                        <div className="grid gap-3 md:grid-cols-2">
                                {[
                                    {
                                        title: "Main Warehouse North",
                                        subtitle: "Industrial Ave, Building 4-A, Logistics Park",
                                    },
                                {
                                    title: "Regional Headquarters",
                                    subtitle: "452 Skyline Blvd, Floor 22, Corporate Center",
                                },
                            ].map((item) => (
                                <article key={item.title} className="flex items-center gap-3 rounded-xl border border-gray-100 bg-white p-4 shadow-sm">
                                    <span className="rounded-xl bg-gray-100 p-3 text-green-700">
                                        <MapPin size={16} />
                                    </span>
                                    <div className="flex-1">
                                        <p className="font-bold">{item.title}</p>
                                        <p className="text-xs text-gray-500">{item.subtitle}</p>
                                    </div>
                                    <Link
                                        href={`/customer/addresses/delete?name=${encodeURIComponent(item.title)}&line=${encodeURIComponent(item.subtitle)}`}
                                        className="rounded-full p-2 text-gray-400 transition hover:bg-gray-100 hover:text-green-700"
                                    >
                                        <Edit size={14} />
                                    </Link>
                                </article>
                            ))}
                        </div>
                    </section>
                </div>

                <nav className="fixed bottom-0 left-0 right-0 z-30 border-t border-gray-100 bg-white/95 px-2 pb-[calc(1rem+env(safe-area-inset-bottom))] pt-3 backdrop-blur">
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
