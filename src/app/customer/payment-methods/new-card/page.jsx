"use client";

import Link from "next/link";
import { ArrowLeft, ArrowRight, CreditCard, HelpCircle, Home, Package2, ShieldCheck, User, Wallet } from "lucide-react";
import RouteGuard from "@/components/RouteGuard";

export default function CustomerAddNewCardPage() {
    return (
        <RouteGuard requireAuth allowedRoles={["Customer"]}>
            <main className="min-h-screen bg-[linear-gradient(180deg,#f8fbe9_0%,#f8fafc_35%,#f5f7fb_100%)] pb-28 text-gray-900">
                <header className="sticky top-0 z-20 border-b border-gray-100 bg-white/95 backdrop-blur">
                    <div className="mx-auto flex w-full max-w-2xl items-center justify-between px-4 py-4 md:px-6">
                        <div className="flex items-center gap-3">
                            <Link href="/customer/payment-methods" className="rounded-full p-2 text-green-700 transition hover:bg-green-50">
                                <ArrowLeft size={18} />
                            </Link>
                            <h1 className="text-xl font-bold tracking-tight text-green-700">Add New Card</h1>
                        </div>
                        <div className="w-8" />
                    </div>
                </header>

                <div className="mx-auto w-full max-w-2xl space-y-6 px-4 py-6 md:px-6">
                    <section className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-green-700 to-green-500 p-6 text-white shadow-xl shadow-green-500/25">
                        <div className="absolute -right-24 -top-20 h-64 w-64 rounded-full bg-white/10 blur-3xl" />
                        <div className="relative z-10 flex min-h-[200px] flex-col justify-between">
                            <div className="flex items-start justify-between">
                                <span className="text-xs font-bold uppercase tracking-[0.12em] text-white/70">Fleetra Corporate</span>
                                <CreditCard size={28} />
                            </div>
                            <div>
                                <p className="mb-4 text-2xl font-medium tracking-[0.2em]">•••• •••• •••• ••••</p>
                                <div className="flex items-end justify-between">
                                    <div>
                                        <p className="text-[10px] uppercase tracking-[0.1em] text-white/70">Card Holder</p>
                                        <p className="text-sm font-semibold">Enter Name</p>
                                    </div>
                                    <div className="text-right">
                                        <p className="text-[10px] uppercase tracking-[0.1em] text-white/70">Expires</p>
                                        <p className="text-sm font-semibold">MM/YY</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </section>

                    <section className="space-y-5 rounded-3xl bg-white p-6 shadow-sm">
                        <div className="space-y-2">
                            <label className="px-1 text-[11px] font-bold uppercase tracking-[0.08em] text-gray-500">Cardholder Name</label>
                            <input
                                type="text"
                                placeholder="Johnathan Doe"
                                className="w-full rounded-xl border-0 bg-gray-100 px-4 py-4 text-sm outline-none ring-0 transition focus:ring-2 focus:ring-green-200"
                            />
                        </div>

                        <div className="space-y-2">
                            <label className="px-1 text-[11px] font-bold uppercase tracking-[0.08em] text-gray-500">Card Number</label>
                            <div className="relative">
                                <CreditCard size={16} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" />
                                <input
                                    type="text"
                                    placeholder="0000 0000 0000 0000"
                                    className="w-full rounded-xl border-0 bg-gray-100 py-4 pl-11 pr-4 text-sm outline-none ring-0 transition focus:ring-2 focus:ring-green-200"
                                />
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-3">
                            <div className="space-y-2">
                                <label className="px-1 text-[11px] font-bold uppercase tracking-[0.08em] text-gray-500">Expiry Date</label>
                                <input
                                    type="text"
                                    placeholder="MM / YY"
                                    className="w-full rounded-xl border-0 bg-gray-100 px-4 py-4 text-sm outline-none ring-0 transition focus:ring-2 focus:ring-green-200"
                                />
                            </div>
                            <div className="space-y-2">
                                <label className="px-1 text-[11px] font-bold uppercase tracking-[0.08em] text-gray-500">CVV</label>
                                <div className="relative">
                                    <input
                                        type="password"
                                        placeholder="•••"
                                        className="w-full rounded-xl border-0 bg-gray-100 px-4 py-4 text-sm outline-none ring-0 transition focus:ring-2 focus:ring-green-200"
                                    />
                                    <HelpCircle size={16} className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-gray-500" />
                                </div>
                            </div>
                        </div>
                    </section>

                    <section className="flex items-center justify-between rounded-2xl bg-gray-100 px-5 py-4">
                        <div className="flex items-center gap-3">
                            <div className="rounded-lg bg-green-100 p-2 text-green-700">
                                <ShieldCheck size={16} />
                            </div>
                            <div>
                                <p className="text-sm font-semibold">Set as Default</p>
                                <p className="text-xs text-gray-500">Use for all future fleet payments</p>
                            </div>
                        </div>
                        <label className="relative inline-flex cursor-pointer items-center">
                            <input type="checkbox" defaultChecked className="peer sr-only" />
                            <span className="h-6 w-11 rounded-full bg-gray-300 after:absolute after:left-[2px] after:top-[2px] after:h-5 after:w-5 after:rounded-full after:bg-white after:transition-all after:content-[''] peer-checked:bg-green-600 peer-checked:after:translate-x-full" />
                        </label>
                    </section>

                    <p className="flex items-center justify-center gap-2 text-[11px] font-bold uppercase tracking-[0.12em] text-gray-500">
                        <ShieldCheck size={14} />
                        PCI-DSS Encrypted & Secure
                    </p>

                    <Link
                        href="/customer/payment-methods/success"
                        className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-green-700 to-green-500 py-4 text-base font-bold text-white shadow-lg shadow-green-500/25 transition active:scale-[0.98]"
                    >
                        Add Card
                        <ArrowRight size={16} />
                    </Link>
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
