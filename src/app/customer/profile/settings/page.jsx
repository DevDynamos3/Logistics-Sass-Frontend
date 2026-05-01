"use client";

import Link from "next/link";
import { useMemo } from "react";
import {
    ArrowLeft,
    BellRing,
    ChevronRight,
    Globe,
    HelpCircle,
    Home,
    MapPin,
    MoreVertical,
    Package2,
    Plus,
    Trash2,
    User,
    Wallet,
} from "lucide-react";
import RouteGuard from "@/components/RouteGuard";
import { useAuth } from "@/context/AuthContext";

export default function CustomerProfileSettingsPage() {
    const { user } = useAuth();

    const profileInitial = useMemo(() => (user?.name || user?.email || "U").charAt(0).toUpperCase(), [user?.email, user?.name]);
    const displayName = user?.name || "Johnathan Doe";
    const displayEmail = user?.email || "johnathan.doe@fleetra-logistics.com";

    return (
        <RouteGuard requireAuth allowedRoles={["Customer"]}>
            <main className="min-h-screen bg-[linear-gradient(180deg,#f8fbe9_0%,#f8fafc_35%,#f5f7fb_100%)] pb-28 text-gray-900">
                <header className="sticky top-0 z-20 border-b border-gray-100 bg-white/95 backdrop-blur">
                    <div className="mx-auto flex w-full max-w-6xl items-center justify-between px-4 py-4 md:px-6">
                        <div className="flex items-center gap-3">
                            <Link href="/customer" className="rounded-full p-2 text-green-700 transition hover:bg-green-50">
                                <ArrowLeft size={18} />
                            </Link>
                            <h1 className="text-xl font-bold tracking-tight">Profile Settings</h1>
                        </div>
                        <button className="rounded-full p-2 text-green-700 transition hover:bg-green-50">
                            <MoreVertical size={18} />
                        </button>
                    </div>
                </header>

                <div className="mx-auto grid w-full max-w-6xl gap-6 px-4 py-6 md:px-6 lg:grid-cols-12">
                    <aside className="space-y-5 lg:col-span-4">
                        <section className="rounded-[2rem] border border-gray-100 bg-white p-6 text-center shadow-sm">
                            <div className="mx-auto mb-4 flex h-28 w-28 items-center justify-center rounded-full border-4 border-green-100 bg-green-50 text-4xl font-black text-green-700">
                                {profileInitial}
                            </div>
                            <h2 className="text-2xl font-black tracking-tight">{displayName}</h2>
                            <p className="mt-1 text-sm text-gray-500">{displayEmail}</p>
                            <div className="my-5 h-px bg-gray-100" />
                            <div className="grid grid-cols-2 gap-3 text-left">
                                <article className="rounded-xl bg-gray-50 p-3">
                                    <p className="text-[10px] font-bold uppercase tracking-[0.08em] text-gray-500">Deliveries</p>
                                    <p className="text-xl font-black text-green-700">128</p>
                                </article>
                                <article className="rounded-xl bg-gray-50 p-3">
                                    <p className="text-[10px] font-bold uppercase tracking-[0.08em] text-gray-500">Member Since</p>
                                    <p className="text-xl font-black text-green-700">2022</p>
                                </article>
                            </div>
                        </section>

                        <section className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-green-700 to-green-500 p-5 text-white shadow-lg shadow-green-500/25">
                            <div className="absolute -right-8 -top-8 h-28 w-28 rounded-full bg-white/15 blur-2xl" />
                            <p className="text-xs font-bold uppercase tracking-[0.1em] text-white/70">Wallet Credits</p>
                            <p className="mt-2 text-3xl font-black">$1,450.00</p>
                            <button className="mt-4 rounded-full border border-white/25 bg-white/20 px-4 py-2 text-xs font-bold">Top Up Balance</button>
                        </section>
                    </aside>

                    <section className="space-y-6 lg:col-span-8">
                        <section className="space-y-3">
                            <div className="flex items-center justify-between">
                                <h3 className="text-lg font-black">Personal Information</h3>
                                <button className="text-sm font-semibold text-green-700">Edit All</button>
                            </div>
                            <div className="grid gap-3 md:grid-cols-2">
                                {[
                                    { label: "Full Name", value: displayName },
                                    { label: "Phone Number", value: "+1 (555) 0123-4567" },
                                ].map((field) => (
                                    <article key={field.label} className="flex items-center justify-between rounded-xl bg-gray-100 p-4">
                                        <div>
                                            <p className="text-[11px] font-bold uppercase tracking-[0.08em] text-gray-500">{field.label}</p>
                                            <p className="font-medium">{field.value}</p>
                                        </div>
                                        <ChevronRight size={16} className="text-gray-400" />
                                    </article>
                                ))}
                                <article className="flex items-center justify-between rounded-xl bg-gray-100 p-4 md:col-span-2">
                                    <div>
                                        <p className="text-[11px] font-bold uppercase tracking-[0.08em] text-gray-500">Verified Email</p>
                                        <p className="font-medium">{displayEmail}</p>
                                    </div>
                                    <span className="text-xs font-bold text-green-700">Verified</span>
                                </article>
                            </div>
                        </section>

                        <section className="space-y-3">
                            <div className="flex items-center justify-between">
                                <h3 className="text-lg font-black">Saved Addresses</h3>
                                <Link href="/customer/addresses" className="inline-flex items-center gap-1 rounded-full bg-green-100 px-3 py-1 text-sm font-bold text-green-700">
                                    <Plus size={14} />
                                    Add New
                                </Link>
                            </div>
                            <div className="space-y-2">
                                {[
                                    { tag: "home", title: "Home Address", value: "123 Logistics Boulevard, suite 400, Chicago, IL 60601" },
                                    { tag: "work", title: "Fleetra HQ (Office)", value: "888 Kinetic Tower, Floor 12, Chicago, IL 60611" },
                                ].map((address) => (
                                    <article key={address.title} className="flex items-start gap-3 rounded-xl border border-gray-100 bg-white p-4 shadow-sm">
                                        <div className="rounded-full bg-gray-100 p-2">
                                            <MapPin size={14} className="text-green-700" />
                                        </div>
                                        <div className="flex-1">
                                            <Link href="/customer/addresses" className="font-bold hover:text-green-700">
                                                {address.title}
                                            </Link>
                                            <p className="text-sm text-gray-500">{address.value}</p>
                                        </div>
                                        <Link
                                            href={`/customer/addresses/delete?name=${encodeURIComponent(address.title)}&line=${encodeURIComponent(address.value)}`}
                                            className="rounded-full p-2 text-gray-400 transition hover:bg-red-50 hover:text-red-600"
                                        >
                                            <Trash2 size={14} />
                                        </Link>
                                    </article>
                                ))}
                            </div>
                        </section>

                        <section className="space-y-3">
                            <h3 className="text-lg font-black">Preferences</h3>
                            <div className="grid gap-4 md:grid-cols-2">
                                <article className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
                                    <div className="mb-4 flex items-center gap-2">
                                        <BellRing size={16} className="text-green-700" />
                                        <p className="font-bold">Notifications</p>
                                    </div>
                                    <div className="space-y-4 text-sm">
                                        <div className="flex items-center justify-between">
                                            <span>Push Notifications</span>
                                            <span className="h-6 w-10 rounded-full bg-green-600" />
                                        </div>
                                        <div className="flex items-center justify-between">
                                            <span>Email Updates</span>
                                            <span className="h-6 w-10 rounded-full bg-gray-300" />
                                        </div>
                                        <div className="flex items-center justify-between">
                                            <span>Dark Mode</span>
                                            <span className="h-6 w-10 rounded-full bg-gray-300" />
                                        </div>
                                    </div>
                                </article>
                                <article className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
                                    <div className="mb-4 flex items-center gap-2">
                                        <Globe size={16} className="text-green-700" />
                                        <p className="font-bold">Language & Region</p>
                                    </div>
                                    <div className="space-y-2">
                                        <button className="flex w-full items-center justify-between rounded-xl bg-gray-100 px-4 py-3 text-sm">
                                            <span>English (US)</span>
                                            <ChevronRight size={14} className="text-gray-400" />
                                        </button>
                                        <button className="flex w-full items-center justify-between rounded-xl bg-gray-100 px-4 py-3 text-sm">
                                            <span>Currency (USD)</span>
                                            <ChevronRight size={14} className="text-gray-400" />
                                        </button>
                                    </div>
                                </article>
                            </div>
                        </section>

                        <section className="rounded-xl bg-gray-100 p-2">
                            {[
                                { label: "Help Center", icon: HelpCircle },
                                { label: "Privacy Policy", icon: User },
                                { label: "Terms of Service", icon: User },
                            ].map((item) => (
                                <Link key={item.label} href="/customer" className="flex items-center justify-between rounded-xl px-3 py-3 transition hover:bg-gray-200/70">
                                    <div className="flex items-center gap-3">
                                        <item.icon size={16} className="text-gray-500" />
                                        <span className="font-medium">{item.label}</span>
                                    </div>
                                    <ChevronRight size={14} className="text-gray-400" />
                                </Link>
                            ))}
                        </section>

                        <button className="mb-4 inline-flex w-full items-center justify-center gap-2 rounded-2xl border-2 border-red-100 py-4 font-bold text-red-600 transition hover:bg-red-50">
                            Log Out of Fleetra
                        </button>
                    </section>
                </div>

                <nav className="fixed bottom-0 left-0 right-0 z-30 border-t border-gray-100 bg-white/95 px-2 pb-[calc(1rem+env(safe-area-inset-bottom))] pt-3 backdrop-blur">
                    <div className="mx-auto grid w-full max-w-md grid-cols-5 gap-1">
                        {[
                            { label: "Home", icon: Home, href: "/customer" },
                            { label: "Track", icon: MapPin, href: "/customer/track/SHP-9821-XL" },
                            { label: "Orders", icon: Package2, href: "/customer/orders" },
                            { label: "Wallet", icon: Wallet, href: "/customer/wallet" },
                            { label: "Profile", icon: User, href: "/customer/profile/settings", active: true },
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
