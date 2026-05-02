"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ChevronLeft, Loader2, Mail, MapPin, Phone, Shield, Truck, UserRound } from "lucide-react";
import { logisticsApi } from "@/lib/logisticsApi";
import { toast } from "react-hot-toast";

export default function DriverDetailsPage() {
    const { id } = useParams();
    const [loading, setLoading] = useState(true);
    const [driver, setDriver] = useState(null);

    useEffect(() => {
        const loadDriver = async () => {
            try {
                const data = await logisticsApi.getDriverById(id);
                setDriver(data);
            } catch (error) {
                toast.error(error.message || "Failed to load driver");
                setDriver(null);
            } finally {
                setLoading(false);
            }
        };

        loadDriver();
    }, [id]);

    if (loading) {
        return (
            <div className="flex min-h-[320px] flex-col items-center justify-center gap-4">
                <Loader2 className="animate-spin text-primary-600" size={32} />
                <p className="text-[10px] font-black uppercase tracking-[0.2em] text-neutral-400">Loading driver</p>
            </div>
        );
    }

    if (!driver) {
        return (
            <div className="space-y-6">
                <Link href="/super-admin/drivers" className="flex items-center gap-2 text-neutral-400 font-black uppercase tracking-widest text-[10px] hover:text-primary-600 transition-colors">
                    <ChevronLeft size={16} strokeWidth={3} />
                    Back to Drivers
                </Link>
                <div className="rounded-[40px] border border-neutral-100 bg-white p-10 text-center dark:border-neutral-800 dark:bg-neutral-900">
                    <h1 className="text-2xl font-black dark:text-white">Driver not available</h1>
                    <p className="mt-3 text-sm text-neutral-500">The backend did not return a driver record for this ID.</p>
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-8">
            <Link href="/super-admin/drivers" className="flex items-center gap-2 text-neutral-400 font-black uppercase tracking-widest text-[10px] hover:text-primary-600 transition-colors">
                <ChevronLeft size={16} strokeWidth={3} />
                Back to Drivers
            </Link>

            <section className="rounded-[40px] border border-neutral-100 bg-white p-6 shadow-sm dark:border-neutral-800 dark:bg-neutral-900 md:p-8">
                <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
                    <div className="flex items-center gap-4">
                        <div className="flex h-20 w-20 items-center justify-center overflow-hidden rounded-[28px] bg-primary-50 text-primary-600 dark:bg-primary-900/20">
                            {driver.profileImage ? (
                                <div className="relative h-full w-full">
                                    <Image src={driver.profileImage} alt={driver.name} fill sizes="80px" className="object-cover" />
                                </div>
                            ) : (
                                <UserRound size={30} />
                            )}
                        </div>
                        <div>
                            <p className="text-[10px] font-black uppercase tracking-widest text-neutral-400">{driver.status}</p>
                            <h1 className="mt-2 text-3xl font-black tracking-tight dark:text-white">{driver.name}</h1>
                            <p className="mt-2 text-sm font-medium text-neutral-500 dark:text-neutral-400">{driver.bio}</p>
                        </div>
                    </div>
                    <div className="rounded-[24px] bg-neutral-50 px-5 py-4 dark:bg-neutral-800/60">
                        <p className="text-[10px] font-black uppercase tracking-widest text-neutral-400">Assigned Unit</p>
                        <p className="mt-2 text-sm font-bold dark:text-white">{driver.unitName || "Unassigned"}</p>
                    </div>
                </div>
            </section>

            <div className="grid gap-6 md:grid-cols-2">
                {[
                    { label: "Email", value: driver.email, icon: Mail },
                    { label: "Phone", value: driver.phoneNumber, icon: Phone },
                    { label: "Address", value: driver.address, icon: MapPin },
                    { label: "Unit Phone", value: driver.unitPhoneNumber || "Not available", icon: Truck },
                ].map((item) => (
                    <div key={item.label} className="rounded-[30px] border border-neutral-100 bg-white p-6 shadow-sm dark:border-neutral-800 dark:bg-neutral-900">
                        <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-2xl bg-primary-50 text-primary-600 dark:bg-primary-900/20">
                            <item.icon size={18} />
                        </div>
                        <p className="text-[10px] font-black uppercase tracking-widest text-neutral-400">{item.label}</p>
                        <p className="mt-2 text-sm font-bold text-neutral-700 dark:text-neutral-200">{item.value}</p>
                    </div>
                ))}
            </div>

            <section className="rounded-[40px] border border-neutral-100 bg-white p-6 shadow-sm dark:border-neutral-800 dark:bg-neutral-900 md:p-8">
                <div className="flex items-start gap-4">
                    <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-primary-50 text-primary-600 dark:bg-primary-900/20">
                        <Shield size={18} />
                    </div>
                    <div className="space-y-3">
                        <h2 className="text-xl font-black tracking-tight dark:text-white">Operational Status</h2>
                        <p className="text-sm font-medium leading-6 text-neutral-500 dark:text-neutral-400">
                            Unit status: {driver.unitStatus}. Last available time: {driver.lastAvailableTime ? new Date(driver.lastAvailableTime).toLocaleString() : "Not available"}.
                        </p>
                        <p className="text-sm font-medium leading-6 text-neutral-500 dark:text-neutral-400">
                            Last known location: {driver.lastKnownLocation?.address || "Not available"}.
                        </p>
                    </div>
                </div>
            </section>
        </div>
    );
}
