"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowRight, Building2, Loader2, ShieldCheck, ShoppingCart, Truck, X, UserCircle, CheckCircle2 } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import RouteGuard from "@/components/RouteGuard";
import BackButton from "@/components/BackButton";
import { logisticsApi } from "@/lib/logisticsApi";

const NIGERIAN_CITIES = [
    "Lagos",
    "Abuja",
    "Port Harcourt",
    "Kano",
    "Ibadan",
    "Abeokuta",
    "Enugu",
    "Kaduna",
    "Onitsha",
    "Benin",
];

function SelectRoleContent() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const roleFromQuery = searchParams.get("role");
    
    const [isDriverModalOpen, setIsDriverModalOpen] = useState(roleFromQuery === "driver");

    const roles = [
        {
            id: "user",
            title: "Customer / Shipper",
            description: "Manage deliveries, track shipments, and oversee logistics operations.",
            icon: ShoppingCart,
            href: "/signup/customer",
        },
        {
            id: "driver",
            title: "Driver / Carrier",
            description: "Manage vehicle routes, accept delivery tasks, and monitor performance.",
            icon: Truck,
            onClick: () => setIsDriverModalOpen(true),
        },
    ];

    const driverOptions = [
        {
            value: "individual",
            label: "Independent Carrier",
            description: "For individual vehicle owners and freelance riders.",
            icon: UserCircle,
            href: "/signup/driver?type=individual",
        },
        {
            value: "organization",
            label: "Fleet Organization",
            description: "For drivers affiliated with a logistics unit or hub.",
            icon: Building2,
            href: "/signup/driver?type=organization",
        },
    ];

    return (
        <RouteGuard redirectAuthenticatedToDashboard>
            <main className="relative min-h-screen overflow-x-hidden bg-[#f8fafc] px-4 py-8 text-gray-900 md:px-10 md:py-16">
                <div className="pointer-events-none absolute -left-40 top-12 h-80 w-80 rounded-full bg-[#22c55e]/5 blur-[120px]" />
                <div className="pointer-events-none absolute -right-40 bottom-12 h-80 w-80 rounded-full bg-gray-900/5 blur-[120px]" />

                <div className="mx-auto flex w-full max-w-6xl flex-col items-center">
                    <div className="w-full flex justify-start mb-8">
                        <BackButton />
                    </div>
                    <header className="mb-12 space-y-4 text-center md:mb-20">
                        <div className="inline-flex items-center gap-2 rounded-full border border-gray-100 bg-white px-4 py-1.5 text-[10px] font-bold uppercase tracking-[0.2em] text-[#006e2f] shadow-sm">
                            <ShieldCheck size={14} />
                            Fleetra Logistics Network
                        </div>
                        <h1 className="max-w-3xl text-4xl font-black leading-tight tracking-tight text-gray-900 md:text-5xl">
                            Account Type Selection
                        </h1>
                        <p className="max-w-2xl text-sm leading-7 text-gray-500 md:text-base">
                            Select the role that best defines your operation to proceed with the registration process.
                        </p>
                    </header>

                    <section className="grid gap-6 md:grid-cols-2 lg:grid-cols-2 max-w-4xl w-full">
                        {roles.map((role) => {
                            const Content = (
                                <>
                                    <div className="mb-12 flex items-start justify-between">
                                        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gray-50 text-[#006e2f] transition group-hover:bg-[#006e2f] group-hover:text-white">
                                            <role.icon size={24} />
                                        </div>
                                        <ArrowRight size={18} className="text-[#006e2f] opacity-0 transition group-hover:opacity-100" />
                                    </div>
                                    <div className="mt-auto">
                                        <h2 className="text-xl font-black tracking-tight text-gray-900">{role.title}</h2>
                                        <p className="mt-3 text-sm leading-6 text-gray-500">{role.description}</p>
                                    </div>
                                </>
                            );

                            if (role.onClick) {
                                return (
                                    <button
                                        key={role.title}
                                        onClick={role.onClick}
                                        className="group relative flex min-h-[240px] flex-col text-left rounded-[32px] border border-gray-100 bg-white p-8 shadow-[0_20px_50px_rgba(0,0,0,0.03)] transition hover:-translate-y-1 hover:border-[#cde5d2]"
                                    >
                                        {Content}
                                    </button>
                                );
                            }

                            return (
                                <Link
                                    key={role.title}
                                    href={role.href}
                                    className="group relative flex min-h-[240px] flex-col rounded-[32px] border border-gray-100 bg-white p-8 shadow-[0_20px_50px_rgba(0,0,0,0.03)] transition hover:-translate-y-1 hover:border-[#cde5d2]"
                                >
                                    {Content}
                                </Link>
                            );
                        })}
                    </section>
                </div>

                {/* Driver Type Modal */}
                <AnimatePresence>
                    {isDriverModalOpen && (
                        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
                            <motion.div
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                exit={{ opacity: 0 }}
                                onClick={() => setIsDriverModalOpen(false)}
                                className="absolute inset-0 bg-gray-900/20 backdrop-blur-sm"
                            />
                            
                            <motion.div
                                initial={{ opacity: 0, scale: 0.95, y: 10 }}
                                animate={{ opacity: 1, scale: 1, y: 0 }}
                                exit={{ opacity: 0, scale: 0.95, y: 10 }}
                                className="relative w-full max-w-xl overflow-hidden rounded-[32px] border border-white bg-white p-6 shadow-[0_30px_70px_rgba(0,0,0,0.1)] md:p-10"
                                onClick={(e) => e.stopPropagation()}
                            >
                                <button
                                    onClick={() => setIsDriverModalOpen(false)}
                                    className="absolute right-6 top-6 flex h-10 w-10 items-center justify-center rounded-full bg-gray-50 text-gray-400 transition hover:bg-gray-100 hover:text-gray-900"
                                >
                                    <X size={20} />
                                </button>

                                <div className="mb-10 text-center">
                                    <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-gray-50 text-[#006e2f]">
                                        <Truck size={32} />
                                    </div>
                                    <h2 className="text-2xl font-black tracking-tight text-gray-900">Carrier Operation Type</h2>
                                    <p className="mt-3 text-sm text-gray-500">Specify your carrier status to proceed with enrollment.</p>
                                </div>

                                <div className="grid gap-4 sm:grid-cols-2">
                                    {driverOptions.map((option) => (
                                        <Link
                                            key={option.value}
                                            href={option.href}
                                            className="group relative flex flex-col items-center text-center rounded-[24px] border border-gray-100 bg-white p-8 transition hover:border-[#cde5d2] hover:shadow-lg hover:shadow-[#006e2f]/5"
                                        >
                                            <div className="mb-6 flex h-14 w-14 items-center justify-center rounded-xl bg-gray-50 text-[#006e2f] transition group-hover:bg-[#006e2f] group-hover:text-white">
                                                <option.icon size={24} />
                                            </div>
                                            <h3 className="text-lg font-black tracking-tight text-gray-900">{option.label}</h3>
                                            <p className="mt-2 text-xs leading-relaxed text-gray-400">{option.description}</p>
                                        </Link>
                                    ))}
                                </div>
                            </motion.div>
                        </div>
                    )}
                </AnimatePresence>
            </main>
        </RouteGuard>
    );
}

export default function SelectRolePage() {
    return (
        <Suspense fallback={null}>
            <SelectRoleContent />
        </Suspense>
    );
}
