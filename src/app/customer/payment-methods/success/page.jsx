"use client";

import Link from "next/link";
import { Check, Home, Package2, ReceiptText, User, Wallet } from "lucide-react";
import RouteGuard from "@/components/RouteGuard";

export default function CustomerPaymentSuccessPage() {
    return (
        <RouteGuard requireAuth allowedRoles={["Customer"]}>
            <main className="flex min-h-screen flex-col bg-[linear-gradient(180deg,#f8fbe9_0%,#f8fafc_35%,#f5f7fb_100%)] text-gray-900">
                <header className="fixed top-0 z-20 w-full border-b border-gray-100 bg-white/95 backdrop-blur">
                    <div className="mx-auto flex w-full max-w-3xl items-center justify-between px-4 py-4 md:px-6">
                        <h1 className="text-2xl font-black tracking-tight text-green-700">Fleetra</h1>
                        <div className="h-10 w-10 rounded-full border-2 border-green-200 bg-green-100" />
                    </div>
                </header>

                <div className="mx-auto flex w-full max-w-3xl flex-1 flex-col items-center justify-center px-4 pb-28 pt-24 md:px-6">
                    <div className="relative mb-8">
                        <div className="absolute inset-0 scale-150 rounded-full bg-green-200/30 blur-3xl" />
                        <div className="relative flex h-24 w-24 items-center justify-center rounded-full bg-green-500 text-white shadow-lg shadow-green-500/30">
                            <Check size={46} />
                        </div>
                    </div>

                    <div className="mb-8 text-center">
                        <h2 className="text-4xl font-black tracking-tight md:text-5xl">Payment Successful</h2>
                        <p className="mt-2 text-sm font-medium text-gray-600">Your fleet operation is fueled and ready.</p>
                    </div>

                    <section className="relative w-full max-w-md overflow-hidden rounded-[2rem] border border-gray-100 bg-white/85 p-6 shadow-sm backdrop-blur">
                        <div className="absolute -right-10 -top-10 h-28 w-28 rounded-full bg-green-100/60" />
                        <div className="relative">
                            <div className="mb-5 border-b border-gray-100 pb-5 text-center">
                                <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-gray-500">Total Amount</p>
                                <p className="mt-1 text-5xl font-black tracking-tight text-green-700">$245.00</p>
                            </div>
                            <div className="space-y-3 text-sm">
                                <div className="flex items-center justify-between">
                                    <span className="text-gray-500">Payment Method</span>
                                    <span className="font-semibold">Visa •••• 4242</span>
                                </div>
                                <div className="flex items-center justify-between">
                                    <span className="text-gray-500">Transaction ID</span>
                                    <span className="font-semibold">#TXN-882910</span>
                                </div>
                                <div className="flex items-center justify-between">
                                    <span className="text-gray-500">Date & Time</span>
                                    <span className="font-semibold">Oct 24, 2023 | 14:32</span>
                                </div>
                            </div>
                        </div>
                    </section>

                    <div className="mt-8 w-full max-w-md space-y-3">
                        <Link
                            href="/customer"
                            className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-green-700 to-green-500 py-4 text-sm font-bold text-white shadow-lg shadow-green-500/25"
                        >
                            Back to Dashboard
                        </Link>
                        <button className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-gray-100 py-4 text-sm font-bold text-gray-800">
                            <ReceiptText size={16} />
                            View Receipt
                        </button>
                    </div>
                </div>

                <nav className="fixed bottom-0 left-0 right-0 z-30 border-t border-gray-100 bg-white/95 px-2 pb-[calc(1rem+env(safe-area-inset-bottom))] pt-3 backdrop-blur">
                    <div className="mx-auto grid w-full max-w-md grid-cols-5 gap-1">
                        {[
                            { label: "Home", icon: Home, href: "/customer" },
                            { label: "Fleet", icon: Package2, href: "/customer/shipment/review" },
                            { label: "Map", icon: Package2, href: "/customer" },
                            { label: "Wallet", icon: Wallet, href: "/customer/payment-methods", active: true },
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
