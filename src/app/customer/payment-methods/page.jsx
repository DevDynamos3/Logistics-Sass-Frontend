"use client";

import Link from "next/link";
import { useMemo } from "react";
import {
    ArrowLeft,
    Building2,
    CreditCard,
    Home,
    MoreVertical,
    Package2,
    Pencil,
    Plus,
    Trash2,
    User,
    Wallet,
} from "lucide-react";
import RouteGuard from "@/components/RouteGuard";

export default function CustomerPaymentMethodsPage() {
    const savedMethods = useMemo(
        () => [
            {
                id: "paypal",
                name: "PayPal",
                subtitle: "alex.f@fleetra.com",
                type: "wallet",
            },
            {
                id: "applepay",
                name: "Apple Pay",
                subtitle: "Linked to iCloud",
                type: "apple",
            },
        ],
        [],
    );

    return (
        <RouteGuard requireAuth allowedRoles={["Customer"]}>
            <main className="min-h-screen bg-[linear-gradient(180deg,#f8fbe9_0%,#f8fafc_35%,#f5f7fb_100%)] pb-28 text-gray-900">
                <header className="sticky top-0 z-20 border-b border-gray-100 bg-white/95 backdrop-blur">
                    <div className="mx-auto flex w-full max-w-3xl items-center justify-between px-4 py-4 md:px-6">
                        <div className="flex items-center gap-3">
                            <Link href="/customer/wallet" className="rounded-full p-2 text-green-700 transition hover:bg-green-50">
                                <ArrowLeft size={18} />
                            </Link>
                            <h1 className="text-lg font-bold tracking-tight text-green-700">Payment Methods</h1>
                        </div>
                        <span className="text-xl font-black tracking-tight text-green-700">Fleetra</span>
                    </div>
                </header>

                <div className="mx-auto w-full max-w-3xl space-y-8 px-4 py-6 md:px-6">
                    <section>
                        <div className="mb-5 flex items-end justify-between gap-3">
                            <div>
                                <p className="mb-1 text-[11px] font-bold uppercase tracking-[0.1em] text-gray-500">Primary Method</p>
                                <h2 className="text-3xl font-black tracking-tight">Active Wallet</h2>
                            </div>
                            <Link
                                href="/customer/payment-methods/new-card"
                                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-br from-green-700 to-green-500 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-green-500/25"
                            >
                                <Plus size={16} />
                                Add New
                            </Link>
                        </div>

                        <article className="relative aspect-[1.65/1] w-full overflow-hidden rounded-[2rem] bg-gradient-to-br from-green-700 to-green-500 p-6 shadow-2xl shadow-green-500/25">
                            <div className="absolute -right-24 -top-20 h-64 w-64 rounded-full bg-white/10 blur-3xl" />
                            <div className="absolute -bottom-20 -left-16 h-56 w-56 rounded-full bg-white/10 blur-2xl" />
                            <div className="relative z-10 flex h-full flex-col justify-between text-white">
                                <div className="flex items-start justify-between">
                                    <div>
                                        <p className="text-xs font-semibold uppercase tracking-[0.1em] text-white/70">Corporate Fleet</p>
                                        <div className="mt-2 flex items-center gap-3">
                                            <CreditCard size={26} />
                                            <span className="text-lg font-bold tracking-wide">•••• 4242</span>
                                        </div>
                                    </div>
                                    <span className="rounded-full border border-white/30 bg-white/20 px-4 py-1 text-[10px] font-bold uppercase tracking-[0.1em]">
                                        Default
                                    </span>
                                </div>
                                <div className="flex items-end justify-between">
                                    <div>
                                        <p className="text-[10px] uppercase tracking-[0.1em] text-white/70">Card Holder</p>
                                        <p className="text-base font-semibold">ALEXANDER FLEETRA</p>
                                    </div>
                                    <div className="text-right">
                                        <p className="text-lg font-black tracking-tight">VISA</p>
                                        <p className="text-[10px] text-white/70">Exp 12/28</p>
                                    </div>
                                </div>
                            </div>
                        </article>
                    </section>

                    <section>
                        <h3 className="mb-4 flex items-center gap-2 text-xl font-black tracking-tight">
                            Saved Methods
                            <span className="h-px flex-1 bg-gray-200" />
                        </h3>
                        <div className="space-y-3">
                            {savedMethods.map((method) => (
                                <article key={method.id} className="flex items-center justify-between rounded-2xl bg-white p-5 shadow-sm transition hover:bg-gray-50">
                                    <div className="flex items-center gap-3">
                                        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gray-100">
                                            {method.type === "apple" ? <Package2 size={18} /> : <Wallet size={18} className="text-blue-700" />}
                                        </div>
                                        <div>
                                            <p className="font-bold">{method.name}</p>
                                            <p className="text-sm text-gray-500">{method.subtitle}</p>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-1">
                                        <button className="rounded-full p-2 text-gray-500 transition hover:bg-gray-100 hover:text-green-700">
                                            {method.type === "apple" ? <Building2 size={16} /> : <Pencil size={16} />}
                                        </button>
                                        {method.type !== "apple" ? (
                                            <button className="rounded-full p-2 text-gray-500 transition hover:bg-gray-100 hover:text-red-600">
                                                <Trash2 size={16} />
                                            </button>
                                        ) : null}
                                    </div>
                                </article>
                            ))}
                        </div>
                    </section>

                    <section>
                        <h3 className="mb-4 flex items-center gap-2 text-xl font-black tracking-tight">
                            Linked Bank Accounts
                            <span className="h-px flex-1 bg-gray-200" />
                        </h3>
                        <article className="rounded-3xl bg-gray-100 p-1">
                            <div className="flex items-center justify-between rounded-2xl bg-white p-5">
                                <div className="flex items-center gap-4">
                                    <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gray-100">
                                        <Building2 size={26} className="text-green-700" />
                                    </div>
                                    <div>
                                        <div className="mb-1 flex items-center gap-2">
                                            <p className="font-bold">Chase Business Checking</p>
                                            <span className="rounded-full bg-green-100 px-2 py-0.5 text-[10px] font-bold uppercase text-green-700">Verified</span>
                                        </div>
                                        <p className="text-xs font-medium tracking-wide text-gray-500">ROUTING ****8921 • ACCOUNT ****4550</p>
                                    </div>
                                </div>
                                <button className="rounded-full p-2 text-gray-500 transition hover:bg-gray-100">
                                    <MoreVertical size={16} />
                                </button>
                            </div>
                        </article>
                        <div className="mt-3 rounded-2xl border border-green-200 bg-green-50 px-4 py-3 text-sm font-medium text-green-800">
                            Direct bank transfers typically clear within 2-3 business days.
                        </div>
                    </section>
                </div>

                <nav className="fixed bottom-0 left-0 right-0 z-30 border-t border-gray-100 bg-white/95 px-2 pb-[calc(1rem+env(safe-area-inset-bottom))] pt-3 backdrop-blur">
                    <div className="mx-auto grid w-full max-w-md grid-cols-4 gap-1">
                        {[
                            { label: "Fleet", icon: Home, href: "/customer" },
                            { label: "Shipments", icon: Package2, href: "/customer/shipment/review" },
                            { label: "Payments", icon: Wallet, href: "/customer/payment-methods", active: true },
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
