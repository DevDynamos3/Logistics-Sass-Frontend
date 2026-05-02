"use client";

import Link from "next/link";
import {
    ArrowLeft,
    HelpCircle,
    Home,
    MapPin,
    Package2,
    Search,
    Shield,
    PhoneCall,
    Truck,
    User,
    Wallet,
} from "lucide-react";
import RouteGuard from "@/components/RouteGuard";

export default function CustomerSupportHubPage() {
    return (
        <RouteGuard requireAuth allowedRoles={["Customer"]}>
            <main className="min-h-screen bg-[linear-gradient(180deg,#f8fbe9_0%,#f8fafc_35%,#f5f7fb_100%)] pb-28 text-gray-900">
                <header className="fixed top-0 z-20 w-full border-b border-gray-100 bg-white/95 backdrop-blur">
                    <div className="mx-auto flex w-full max-w-4xl items-center justify-between px-4 py-4 md:px-6">
                        <div className="flex items-center gap-3">
                            <Link href="/customer" className="rounded-full p-2 text-green-700 transition hover:bg-green-50">
                                <ArrowLeft size={18} />
                            </Link>
                            <h1 className="text-lg font-semibold tracking-tight">Fleetra Support</h1>
                        </div>
                        <button className="rounded-full p-2 text-green-700 transition hover:bg-green-50">
                            <Search size={18} />
                        </button>
                    </div>
                </header>

                <div className="mx-auto w-full max-w-4xl space-y-8 px-4 pb-10 pt-24 md:px-6">
                    <section>
                        <h2 className="mb-5 text-4xl font-black tracking-tight leading-tight">
                            How can we
                            <br />
                            <span className="text-green-700">help you today?</span>
                        </h2>
                        <div className="relative rounded-xl bg-gray-100 p-4">
                            <Search size={16} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" />
                            <input
                                type="text"
                                placeholder="Search for help..."
                                className="w-full border-0 bg-transparent pl-7 pr-2 text-sm outline-none ring-0"
                            />
                        </div>
                    </section>

                    <section>
                        <div className="mb-4 flex items-end justify-between">
                            <h3 className="text-xl font-black">Categories</h3>
                            <button className="text-sm font-semibold text-green-700">View all</button>
                        </div>
                        <div className="grid grid-cols-2 gap-3">
                            {[
                                { title: "Shipping", count: "12 Articles", icon: Truck, tone: "green" },
                                { title: "Tracking", count: "8 Articles", icon: MapPin, tone: "emerald" },
                                { title: "Payments", count: "15 Articles", icon: Wallet, tone: "amber" },
                                { title: "Safety", count: "6 Articles", icon: Shield, tone: "slate" },
                            ].map((item) => (
                                <article key={item.title} className="rounded-[1.5rem] border border-gray-100 bg-white p-5 shadow-sm transition hover:bg-gray-50">
                                    <span
                                        className={`mb-3 inline-flex rounded-xl p-3 ${
                                            item.tone === "green"
                                                ? "bg-green-100 text-green-700"
                                                : item.tone === "emerald"
                                                  ? "bg-emerald-100 text-emerald-700"
                                                  : item.tone === "amber"
                                                    ? "bg-amber-100 text-amber-700"
                                                    : "bg-gray-100 text-gray-700"
                                        }`}
                                    >
                                        <item.icon size={18} />
                                    </span>
                                    <p className="text-sm font-bold">{item.title}</p>
                                    <p className="mt-1 text-[11px] uppercase tracking-[0.08em] text-gray-500">{item.count}</p>
                                </article>
                            ))}
                        </div>
                    </section>

                    <section>
                        <h3 className="mb-4 text-xl font-black">Popular Questions</h3>
                        <div className="space-y-3">
                            {[
                                "How do I track my shipment in real-time?",
                                "What are the payment options for business accounts?",
                                "Can I change the delivery address mid-transit?",
                            ].map((question) => (
                                <article key={question} className="rounded-xl border border-gray-100 bg-white p-4 shadow-sm">
                                    <p className="text-sm font-semibold">{question}</p>
                                </article>
                            ))}
                            <article className="rounded-xl border border-green-200 bg-green-50 p-4 shadow-sm">
                                <p className="mb-2 text-sm font-bold text-green-700">How to report a damaged item?</p>
                                <p className="text-sm text-gray-700">
                                    To report a damaged item, navigate to Shipments, select the order, and tap Report Issue. Upload clear photos and a brief
                                    description.
                                </p>
                            </article>
                        </div>
                    </section>

                    <section className="relative overflow-hidden rounded-[2rem] bg-slate-900 p-6 text-white">
                        <div className="absolute -right-10 -top-10 h-40 w-40 rounded-full bg-green-600/30 blur-3xl" />
                        <div className="relative z-10">
                            <h3 className="text-2xl font-black">Still need help?</h3>
                            <p className="mt-2 max-w-sm text-sm text-slate-300">
                                Our support team is available 24/7 to assist with your fleet needs.
                            </p>
                            <div className="mt-5 space-y-2">
                                <button className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-green-700 to-green-500 py-3 text-sm font-bold text-white">
                                    <HelpCircle size={16} />
                                    Chat with Support
                                </button>
                                <button className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-white/10 py-3 text-sm font-bold text-white transition hover:bg-white/20">
                                    <PhoneCall size={16} />
                                    Call Us Now
                                </button>
                            </div>
                        </div>
                    </section>
                </div>

                <nav className="fixed bottom-0 left-0 right-0 z-30 border-t border-gray-100 bg-white/95 px-2 pb-[calc(1rem+env(safe-area-inset-bottom))] pt-3 backdrop-blur">
                    <div className="mx-auto grid w-full max-w-md grid-cols-4 gap-1">
                        {[
                            { label: "Fleet", icon: Truck, href: "/customer" },
                            { label: "Shipments", icon: Package2, href: "/customer/shipment/review" },
                            { label: "Help", icon: HelpCircle, href: "/customer/support", active: true },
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
