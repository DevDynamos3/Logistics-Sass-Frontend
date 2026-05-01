"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ChevronLeft, Loader2, MapPin, Phone, Truck, UserRound } from "lucide-react";
import { logisticsApi } from "@/lib/logisticsApi";
import { toast } from "react-hot-toast";

export default function UnitDetailsPage() {
    const { id } = useParams();
    const [loading, setLoading] = useState(true);
    const [unit, setUnit] = useState(null);

    useEffect(() => {
        const loadUnit = async () => {
            try {
                const data = await logisticsApi.getUnitById(id);
                setUnit(data);
            } catch (error) {
                toast.error(error.message || "Failed to load unit");
                setUnit(null);
            } finally {
                setLoading(false);
            }
        };

        loadUnit();
    }, [id]);

    if (loading) {
        return (
            <div className="flex min-h-[320px] flex-col items-center justify-center gap-4">
                <Loader2 className="animate-spin text-primary-600" size={32} />
                <p className="text-[10px] font-black uppercase tracking-[0.2em] text-neutral-400">Loading unit</p>
            </div>
        );
    }

    if (!unit) {
        return (
            <div className="space-y-6">
                <Link href="/super-admin/units" className="flex items-center gap-2 text-neutral-400 font-black uppercase tracking-widest text-[10px] hover:text-primary-600 transition-colors">
                    <ChevronLeft size={16} strokeWidth={3} />
                    Back to Units
                </Link>
                <div className="rounded-[40px] border border-neutral-100 bg-white p-10 text-center dark:border-neutral-800 dark:bg-neutral-900">
                    <h1 className="text-2xl font-black dark:text-white">Unit not available</h1>
                    <p className="mt-3 text-sm text-neutral-500">The unit detail endpoint requires a valid unit ID.</p>
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-8">
            <Link href="/super-admin/units" className="flex items-center gap-2 text-neutral-400 font-black uppercase tracking-widest text-[10px] hover:text-primary-600 transition-colors">
                <ChevronLeft size={16} strokeWidth={3} />
                Back to Units
            </Link>

            <section className="rounded-[40px] border border-neutral-100 bg-white p-6 shadow-sm dark:border-neutral-800 dark:bg-neutral-900 md:p-8">
                <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
                    <div>
                        <p className="text-[10px] font-black uppercase tracking-widest text-neutral-400">{unit.status}</p>
                        <h1 className="mt-2 text-3xl font-black tracking-tight dark:text-white">{unit.unitName}</h1>
                    </div>
                    <div className="flex h-16 w-16 items-center justify-center rounded-[24px] bg-primary-50 text-primary-600 dark:bg-primary-900/20">
                        <Truck size={28} />
                    </div>
                </div>

                <div className="mt-8 grid gap-6 md:grid-cols-2">
                    <div className="rounded-[28px] bg-neutral-50 p-5 dark:bg-neutral-800/60">
                        <p className="text-[10px] font-black uppercase tracking-widest text-neutral-400">Contact</p>
                        <p className="mt-3 flex items-center gap-2 text-sm font-medium text-neutral-600 dark:text-neutral-300">
                            <Phone size={16} className="text-primary-600" />
                            {unit.phoneNumber}
                        </p>
                    </div>
                    <div className="rounded-[28px] bg-neutral-50 p-5 dark:bg-neutral-800/60">
                        <p className="text-[10px] font-black uppercase tracking-widest text-neutral-400">Location</p>
                        <p className="mt-3 flex items-start gap-2 text-sm font-medium text-neutral-600 dark:text-neutral-300">
                            <MapPin size={16} className="mt-0.5 shrink-0 text-primary-600" />
                            {unit.address || "No address available"}
                        </p>
                    </div>
                </div>
            </section>

            <section className="rounded-[40px] border border-neutral-100 bg-white p-6 shadow-sm dark:border-neutral-800 dark:bg-neutral-900 md:p-8">
                <h2 className="text-xl font-black tracking-tight dark:text-white">Assigned Drivers</h2>
                <div className="mt-6 space-y-4">
                    {unit.drivers.length > 0 ? unit.drivers.map((driver) => (
                        <Link
                            key={driver.id}
                            href={`/super-admin/drivers/${driver.id}`}
                            className="flex items-center justify-between rounded-[24px] border border-neutral-100 px-5 py-4 transition-colors hover:border-primary-200 hover:bg-neutral-50 dark:border-neutral-800 dark:hover:bg-neutral-800/60"
                        >
                            <div className="flex items-center gap-4">
                                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-primary-50 text-primary-600 dark:bg-primary-900/20">
                                    <UserRound size={18} />
                                </div>
                                <div>
                                    <p className="font-black uppercase tracking-tight dark:text-white">{driver.name}</p>
                                    <p className="mt-1 text-[10px] font-black uppercase tracking-widest text-neutral-400">{driver.status}</p>
                                </div>
                            </div>
                            <span className="text-sm font-bold text-neutral-500 dark:text-neutral-300">{driver.phoneNumber}</span>
                        </Link>
                    )) : (
                        <p className="text-sm text-neutral-500">No drivers are currently assigned to this unit.</p>
                    )}
                </div>
            </section>
        </div>
    );
}
