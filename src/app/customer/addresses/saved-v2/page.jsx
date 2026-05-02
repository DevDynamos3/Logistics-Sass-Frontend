"use client";

import { Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ArrowLeft, Home, MapPin, MoreVertical, Plus, Truck, User } from "lucide-react";
import RouteGuard from "@/components/RouteGuard";

function CustomerSavedAddressesListV2Content() {
    const searchParams = useSearchParams();
    const showDeletedToast = searchParams.get("deleted") === "true";

    return (
        <RouteGuard requireAuth allowedRoles={["Customer"]}>
            <main className="min-h-screen bg-[linear-gradient(180deg,#f8fbe9_0%,#f8fafc_35%,#f5f7fb_100%)] pb-28 text-gray-900">
                <header className="sticky top-0 z-20 border-b border-gray-100 bg-white/95 backdrop-blur">
                    <div className="mx-auto flex w-full max-w-3xl items-center justify-between px-4 py-4 md:px-6">
                        <div className="flex items-center gap-3">
                            <Link href="/customer/profile/settings" className="rounded-full p-2 text-green-700 transition hover:bg-green-50">
                                <ArrowLeft size={18} />
                            </Link>
                            <h1 className="text-lg font-semibold tracking-tight text-green-700">Saved Addresses</h1>
                        </div>
                        <button className="rounded-full p-2 text-green-700 transition hover:bg-green-50">
                            <Plus size={18} />
                        </button>
                    </div>
                </header>

                <div className="mx-auto w-full max-w-3xl space-y-5 px-4 py-6 md:px-6">
                    <section className="rounded-xl bg-gray-100 p-4">
                        <div className="flex items-center gap-3">
                            <MapPin size={16} className="text-gray-500" />
                            <input
                                type="text"
                                placeholder="Search your addresses..."
                                className="w-full border-0 bg-transparent text-sm outline-none ring-0"
                            />
                        </div>
                    </section>

                    <section className="space-y-3">
                        <article className="flex items-start justify-between rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
                            <div className="flex gap-4">
                                <span className="rounded-xl bg-green-100 p-3 text-green-700">
                                    <Home size={16} />
                                </span>
                                <div>
                                    <p className="text-xs font-bold uppercase tracking-[0.12em] text-green-700/80">Primary Residence</p>
                                    <h3 className="font-bold">Home</h3>
                                    <p className="text-sm text-gray-500">
                                        4212 Logistics Way, Suite 400
                                        <br />
                                        San Francisco, CA 94107
                                    </p>
                                </div>
                            </div>
                            <button className="rounded-full p-2 text-gray-400 transition hover:bg-gray-100">
                                <MoreVertical size={16} />
                            </button>
                        </article>

                        <article className="flex items-start justify-between rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
                            <div className="flex gap-4">
                                <span className="rounded-xl bg-emerald-100 p-3 text-emerald-700">
                                    <Truck size={16} />
                                </span>
                                <div>
                                    <p className="text-xs font-bold uppercase tracking-[0.12em] text-emerald-700/80">Corporate Hub</p>
                                    <h3 className="font-bold">Fleetra HQ</h3>
                                    <p className="text-sm text-gray-500">
                                        888 Innovation Drive, Floor 12
                                        <br />
                                        Palo Alto, CA 94304
                                    </p>
                                </div>
                            </div>
                            <button className="rounded-full p-2 text-gray-400 transition hover:bg-gray-100">
                                <MoreVertical size={16} />
                            </button>
                        </article>
                    </section>

                    <section className="pt-2">
                        <h2 className="mb-4 text-xs font-bold uppercase tracking-[0.2em] text-gray-500">Recent Ship-to Locations</h2>
                        <div className="space-y-2">
                            {[
                                { name: "The Sunset Studio", line: "291 Ocean Breeze, Malibu, CA" },
                                { name: "Warehouse 7B", line: "500 Industrial Ave, Oakland, CA" },
                            ].map((item) => (
                                <article key={item.name} className="flex items-center justify-between rounded-xl border border-gray-100 bg-white p-4 shadow-sm">
                                    <div className="flex items-center gap-3">
                                        <span className="rounded-full bg-gray-100 p-2 text-gray-500">
                                            <MapPin size={14} />
                                        </span>
                                        <div>
                                            <p className="font-semibold">{item.name}</p>
                                            <p className="text-sm text-gray-500">{item.line}</p>
                                        </div>
                                    </div>
                                    <button className="rounded-full p-2 text-gray-400 transition hover:bg-gray-100">
                                        <MoreVertical size={14} />
                                    </button>
                                </article>
                            ))}
                        </div>
                    </section>
                </div>

                {showDeletedToast ? (
                    <div className="fixed bottom-24 left-1/2 z-40 w-[calc(100%-2rem)] max-w-md -translate-x-1/2">
                        <div className="flex items-center justify-between gap-3 rounded-xl border-l-4 border-green-400 bg-slate-900 px-4 py-3 text-white shadow-2xl">
                            <div className="flex items-center gap-2">
                                <MapPin size={14} className="text-green-300" />
                                <p className="text-sm font-medium">Address deleted successfully</p>
                            </div>
                            <button className="rounded-lg px-3 py-2 text-sm font-bold uppercase tracking-[0.1em] text-green-300 transition hover:bg-white/10">
                                Undo
                            </button>
                        </div>
                    </div>
                ) : null}

                <nav className="fixed bottom-0 left-0 right-0 z-30 border-t border-gray-100 bg-white/95 px-2 pb-[calc(1rem+env(safe-area-inset-bottom))] pt-3 backdrop-blur">
                    <div className="mx-auto grid w-full max-w-md grid-cols-4 gap-1">
                        {[
                            { label: "Home", icon: Home, href: "/customer" },
                            { label: "Shipments", icon: Truck, href: "/customer/shipment/review" },
                            { label: "Addresses", icon: MapPin, href: "/customer/addresses/saved-v2", active: true },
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

export default function CustomerSavedAddressesListV2Page() {
    return (
        <Suspense fallback={null}>
            <CustomerSavedAddressesListV2Content />
        </Suspense>
    );
}
