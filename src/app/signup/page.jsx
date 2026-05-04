"use client";

import React, { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Package, Truck, Users, X } from "lucide-react";
import RouteGuard from "@/components/RouteGuard";

const ACCOUNT_TYPES = [
    {
        id: "customer",
        title: "Customer",
        description: "Move your loads easily with verified drivers and competitive bids.",
        icon: Package,
        href: "/signup/customer",
    },
    {
        id: "driver-individual",
        title: "Individual Driver",
        description: "Earn on your own terms. Find loads that fit your route and schedule.",
        icon: Truck,
        href: "/signup/driver?type=individual",
    },
    {
        id: "driver-fleet",
        title: "Fleet Driver",
        description: "Join an existing organization. Access assigned loads and fleet tools.",
        icon: Users,
        href: "/signup/driver?type=fleet",
    },
];

function SignupContent() {
    const router = useRouter();
    const [selected, setSelected] = useState("customer");

    const handleContinue = () => {
        const choice = ACCOUNT_TYPES.find((option) => option.id === selected);
        if (choice) router.push(choice.href);
    };

    return (
        <RouteGuard redirectAuthenticatedToDashboard>
            <main className="flex min-h-screen flex-col bg-black text-white">
                <header className="flex items-center justify-between px-5 pt-6">
                    <Link href="/login" className="flex items-center gap-2 text-[#ff6b1a]">
                        <Truck size={22} strokeWidth={2.4} />
                        <span className="text-lg font-black tracking-tight">LoadLink</span>
                    </Link>
                    <Link
                        href="/login"
                        aria-label="Close"
                        className="flex h-10 w-10 items-center justify-center rounded-full border border-neutral-800 text-neutral-300 hover:bg-neutral-900"
                    >
                        <X size={18} />
                    </Link>
                </header>

                <section className="flex-1 px-5 pt-8">
                    <div className="mx-auto max-w-md">
                        <p className="text-center text-xs font-bold uppercase tracking-[0.2em] text-[#ff6b1a]">Step 1 of 3</p>
                        <h1 className="mt-3 text-center text-3xl font-black leading-tight tracking-tight">Choose Your Account Type</h1>
                        <p className="mt-2 text-center text-sm text-neutral-400">
                            Select how you want to use LoadLink to get the tailored experience.
                        </p>

                        <div className="mt-7 space-y-3">
                            {ACCOUNT_TYPES.map((option) => {
                                const Icon = option.icon;
                                const isActive = selected === option.id;
                                return (
                                    <button
                                        key={option.id}
                                        type="button"
                                        onClick={() => setSelected(option.id)}
                                        className={`relative w-full rounded-2xl border bg-[#0e0e0e] p-5 text-left transition ${
                                            isActive
                                                ? "border-[#ff6b1a] shadow-[0_0_0_1px_rgba(255,107,26,0.4)]"
                                                : "border-neutral-800 hover:border-neutral-700"
                                        }`}
                                    >
                                        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-neutral-900 text-neutral-300">
                                            <Icon size={18} className={isActive ? "text-[#ff6b1a]" : ""} />
                                        </div>
                                        <h3 className="mt-4 text-lg font-bold">{option.title}</h3>
                                        <p className="mt-1 text-sm leading-5 text-neutral-400">{option.description}</p>
                                        <span
                                            className={`absolute right-5 top-5 flex h-5 w-5 items-center justify-center rounded-full border ${
                                                isActive ? "border-[#ff6b1a]" : "border-neutral-700"
                                            }`}
                                        >
                                            {isActive ? <span className="h-2.5 w-2.5 rounded-full bg-[#ff6b1a]" /> : null}
                                        </span>
                                    </button>
                                );
                            })}
                        </div>
                    </div>
                </section>

                <footer className="border-t border-neutral-900 px-5 py-5">
                    <button
                        type="button"
                        onClick={handleContinue}
                        className="mx-auto flex h-12 w-full max-w-md items-center justify-center gap-2 rounded-xl bg-[#ff6b1a] text-sm font-bold text-white shadow-[0_0_24px_rgba(255,107,26,0.35)] transition hover:brightness-110"
                    >
                        Continue <ArrowRight size={16} />
                    </button>
                </footer>
            </main>
        </RouteGuard>
    );
}

export default function SignupPage() {
    return (
        <Suspense fallback={null}>
            <SignupContent />
        </Suspense>
    );
}
