"use client";

import React, { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
    ArrowLeft,
    Camera,
    CheckCircle2,
    ChevronRight,
    Loader2,
    Lock,
    Mail,
    MapPin,
    Phone,
    Truck,
    User,
} from "lucide-react";
import { logisticsApi } from "@/lib/logisticsApi";
import { useAuth } from "@/context/AuthContext";
import { toast } from "react-hot-toast";

const defaultForm = {
    fullName: "",
    email: "",
    phone: "",
    address: "",
    model: "",
    plate: "",
    year: "",
    bio: "",
};

export default function DriverEditProfilePage() {
    const { user } = useAuth();
    const [loading, setLoading] = useState(true);
    const [driver, setDriver] = useState(null);
    const [form, setForm] = useState(defaultForm);
    const [notificationsEnabled, setNotificationsEnabled] = useState(true);

    useEffect(() => {
        const loadDriver = async () => {
            if (!user?.id) {
                setLoading(false);
                return;
            }

            try {
                const data = await logisticsApi.getDriverById(user.id);
                setDriver(data);
                setForm({
                    fullName: data.name || "",
                    email: data.email || "",
                    phone: data.phoneNumber || "",
                    address: data.address || "",
                    model: data.unitName || "",
                    plate: "",
                    year: "",
                    bio: data.bio || "",
                });
            } catch (error) {
                toast.error(error.message || "Unable to load profile");
                setDriver(null);
            } finally {
                setLoading(false);
            }
        };

        loadDriver();
    }, [user?.id]);

    const driverTag = useMemo(() => {
        if (!driver?.userId) {
            return "NG-DRV-PENDING";
        }

        const shortId = String(driver.userId).replace(/[^a-zA-Z0-9]/g, "").slice(-6).toUpperCase();
        return `NG-DRV-${shortId || "PENDING"}`;
    }, [driver?.userId]);

    const handleChange = (field) => (event) => {
        setForm((prev) => ({ ...prev, [field]: event.target.value }));
    };

    const handleSave = (event) => {
        event.preventDefault();
        toast("Profile update API is not available yet. This view shows live backend profile data only.", {
            icon: "i",
        });
    };

    if (loading) {
        return (
            <div className="flex min-h-[280px] flex-col items-center justify-center gap-4">
                <Loader2 className="animate-spin text-primary-600" size={32} />
                <p className="text-[10px] font-black uppercase tracking-[0.2em] text-neutral-400">Loading profile editor</p>
            </div>
        );
    }

    if (!driver) {
        return (
            <div className="rounded-[32px] border border-neutral-100 bg-white p-8 text-center dark:border-neutral-800 dark:bg-neutral-900">
                <h1 className="text-2xl font-black dark:text-white">Profile unavailable</h1>
                <p className="mt-3 text-sm text-neutral-500">Could not load your live driver profile from backend.</p>
                <Link
                    href="/driver/profile"
                    className="mt-5 inline-flex items-center gap-2 rounded-xl bg-primary-600 px-4 py-2 text-sm font-bold text-white"
                >
                    <ArrowLeft size={16} />
                    Back to Profile
                </Link>
            </div>
        );
    }

    return (
        <div className="mx-auto max-w-3xl space-y-8 pb-10">
            <section className="flex items-center justify-between rounded-[28px] border border-neutral-100 bg-white p-5 shadow-sm dark:border-neutral-800 dark:bg-neutral-900">
                <div className="flex items-center gap-3">
                    <Link
                        href="/driver/profile"
                        className="flex h-10 w-10 items-center justify-center rounded-full bg-neutral-100 text-primary-700 dark:bg-neutral-800 dark:text-primary-300"
                    >
                        <ArrowLeft size={18} />
                    </Link>
                    <div>
                        <h1 className="text-lg font-bold dark:text-white">Edit Profile</h1>
                        <p className="text-xs text-neutral-500">Fleetra Nigeria driver workspace</p>
                    </div>
                </div>
                <span className="text-sm font-black tracking-tight text-primary-700 dark:text-primary-300">FLEETRA</span>
            </section>

            <main className="space-y-8">
                <section className="flex flex-col items-center">
                    <div className="relative">
                        <div className="relative h-32 w-32 overflow-hidden rounded-full border-4 border-white shadow-sm dark:border-neutral-900">
                            {driver.profileImage ? (
                                <Image src={driver.profileImage} alt={driver.name || "Driver"} fill sizes="128px" className="object-cover" />
                            ) : (
                                <div className="flex h-full w-full items-center justify-center bg-primary-100 text-primary-700 dark:bg-primary-900/30 dark:text-primary-300">
                                    <User size={42} />
                                </div>
                            )}
                        </div>
                        <button
                            type="button"
                            onClick={() =>
                                toast("Profile photo upload endpoint is not exposed yet. Contact Fleetra Nigeria support.", { icon: "i" })
                            }
                            className="absolute bottom-0 right-0 rounded-full border-4 border-white bg-primary-500 p-2 text-white shadow-lg dark:border-neutral-900"
                        >
                            <Camera size={18} />
                        </button>
                    </div>
                    <p className="mt-3 text-[10px] font-black uppercase tracking-[0.2em] text-neutral-500">Driver ID: {driverTag}</p>
                </section>

                <form onSubmit={handleSave} className="space-y-8">
                    <section className="space-y-4">
                        <div className="flex items-center gap-4">
                            <h2 className="text-lg font-bold dark:text-white">Personal Information</h2>
                            <div className="h-px flex-1 bg-neutral-200 dark:bg-neutral-700" />
                        </div>

                        <div className="grid gap-5">
                            <label className="space-y-2">
                                <span className="ml-1 text-[11px] font-bold uppercase tracking-[0.1em] text-neutral-500">Full Name</span>
                                <input
                                    type="text"
                                    value={form.fullName}
                                    onChange={handleChange("fullName")}
                                    className="h-14 w-full rounded-xl border-none bg-neutral-100 px-4 font-medium text-neutral-800 focus:ring-2 focus:ring-primary-500/40 dark:bg-neutral-800 dark:text-neutral-100"
                                />
                            </label>

                            <div className="grid gap-5 md:grid-cols-2">
                                <label className="space-y-2">
                                    <span className="ml-1 text-[11px] font-bold uppercase tracking-[0.1em] text-neutral-500">Email Address</span>
                                    <div className="relative">
                                        <Mail size={16} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-neutral-400" />
                                        <input
                                            type="email"
                                            value={form.email}
                                            onChange={handleChange("email")}
                                            className="h-14 w-full rounded-xl border-none bg-neutral-100 pl-11 pr-4 font-medium text-neutral-800 focus:ring-2 focus:ring-primary-500/40 dark:bg-neutral-800 dark:text-neutral-100"
                                        />
                                    </div>
                                </label>

                                <label className="space-y-2">
                                    <span className="ml-1 text-[11px] font-bold uppercase tracking-[0.1em] text-neutral-500">Phone Number</span>
                                    <div className="relative">
                                        <Phone size={16} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-neutral-400" />
                                        <input
                                            type="tel"
                                            value={form.phone}
                                            onChange={handleChange("phone")}
                                            className="h-14 w-full rounded-xl border-none bg-neutral-100 pl-11 pr-4 font-medium text-neutral-800 focus:ring-2 focus:ring-primary-500/40 dark:bg-neutral-800 dark:text-neutral-100"
                                        />
                                    </div>
                                </label>
                            </div>

                            <label className="space-y-2">
                                <span className="ml-1 text-[11px] font-bold uppercase tracking-[0.1em] text-neutral-500">Address</span>
                                <div className="relative">
                                    <MapPin size={16} className="pointer-events-none absolute left-4 top-5 text-neutral-400" />
                                    <textarea
                                        rows={3}
                                        value={form.address}
                                        onChange={handleChange("address")}
                                        className="w-full rounded-xl border-none bg-neutral-100 py-4 pl-11 pr-4 font-medium text-neutral-800 focus:ring-2 focus:ring-primary-500/40 dark:bg-neutral-800 dark:text-neutral-100"
                                        placeholder="Lagos, Nigeria"
                                    />
                                </div>
                            </label>
                        </div>
                    </section>

                    <section className="space-y-4">
                        <div className="flex items-center gap-4">
                            <h2 className="text-lg font-bold dark:text-white">Vehicle Details</h2>
                            <div className="h-px flex-1 bg-neutral-200 dark:bg-neutral-700" />
                        </div>

                        <div className="rounded-[28px] border border-neutral-100 bg-white p-5 shadow-sm dark:border-neutral-800 dark:bg-neutral-900">
                            <div className="mb-4 flex items-center gap-3">
                                <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-primary-50 text-primary-700 dark:bg-primary-900/30 dark:text-primary-300">
                                    <Truck size={24} />
                                </div>
                                <div>
                                    <p className="text-[10px] font-black uppercase tracking-[0.12em] text-neutral-400">Active Assigned Unit</p>
                                    <h3 className="font-bold dark:text-white">{driver.unitName || "Unassigned"}</h3>
                                </div>
                            </div>

                            <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
                                <label className="space-y-2 md:col-span-2">
                                    <span className="ml-1 text-[11px] font-bold uppercase tracking-[0.1em] text-neutral-500">Model / Unit Name</span>
                                    <input
                                        type="text"
                                        value={form.model}
                                        onChange={handleChange("model")}
                                        className="h-14 w-full rounded-xl border-none bg-neutral-100 px-4 font-medium text-neutral-800 focus:ring-2 focus:ring-primary-500/40 dark:bg-neutral-800 dark:text-neutral-100"
                                    />
                                </label>

                                <label className="space-y-2">
                                    <span className="ml-1 text-[11px] font-bold uppercase tracking-[0.1em] text-neutral-500">Year</span>
                                    <input
                                        type="number"
                                        value={form.year}
                                        onChange={handleChange("year")}
                                        placeholder="2024"
                                        className="h-14 w-full rounded-xl border-none bg-neutral-100 px-4 font-medium text-neutral-800 focus:ring-2 focus:ring-primary-500/40 dark:bg-neutral-800 dark:text-neutral-100"
                                    />
                                </label>

                                <label className="space-y-2 md:col-span-2">
                                    <span className="ml-1 text-[11px] font-bold uppercase tracking-[0.1em] text-neutral-500">License Plate</span>
                                    <input
                                        type="text"
                                        value={form.plate}
                                        onChange={handleChange("plate")}
                                        placeholder="e.g. LAG-123AA"
                                        className="h-14 w-full rounded-xl border-none bg-neutral-100 px-4 font-medium text-neutral-800 focus:ring-2 focus:ring-primary-500/40 dark:bg-neutral-800 dark:text-neutral-100"
                                    />
                                </label>
                            </div>
                            <p className="mt-3 text-xs text-neutral-500">Vehicle registration fields are editable in UI, but backend update APIs are pending.</p>
                        </div>
                    </section>

                    <section className="space-y-4">
                        <div className="flex items-center gap-4">
                            <h2 className="text-lg font-bold dark:text-white">Account Settings</h2>
                            <div className="h-px flex-1 bg-neutral-200 dark:bg-neutral-700" />
                        </div>

                        <button
                            type="button"
                            onClick={() => toast("Password change is handled on the auth flow screen.", { icon: "i" })}
                            className="flex w-full items-center justify-between rounded-xl bg-white p-4 text-left shadow-sm transition hover:bg-neutral-50 dark:bg-neutral-900 dark:hover:bg-neutral-800"
                        >
                            <div className="flex items-center gap-3">
                                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-neutral-100 text-neutral-700 dark:bg-neutral-800 dark:text-neutral-300">
                                    <Lock size={16} />
                                </div>
                                <div>
                                    <p className="font-bold dark:text-white">Change Password</p>
                                    <p className="text-xs text-neutral-500">Managed by secure auth workflow</p>
                                </div>
                            </div>
                            <ChevronRight size={18} className="text-neutral-400" />
                        </button>

                        <div className="flex items-center justify-between rounded-xl bg-white p-4 shadow-sm dark:bg-neutral-900">
                            <div>
                                <p className="font-bold dark:text-white">Push Notifications</p>
                                <p className="text-xs text-neutral-500">Receive new job alerts and traffic incidents in Nigeria corridors</p>
                            </div>
                            <button
                                type="button"
                                onClick={() => setNotificationsEnabled((prev) => !prev)}
                                className={`relative h-6 w-12 rounded-full transition ${notificationsEnabled ? "bg-primary-500" : "bg-neutral-300 dark:bg-neutral-700"}`}
                            >
                                <span
                                    className={`absolute top-1 h-4 w-4 rounded-full bg-white transition ${notificationsEnabled ? "left-7" : "left-1"}`}
                                />
                            </button>
                        </div>
                    </section>

                    <div className="rounded-[24px] border border-primary-100 bg-primary-50/60 p-4 text-sm text-primary-800 dark:border-primary-900/30 dark:bg-primary-900/20 dark:text-primary-200">
                        Live identity fields are fetched from Fleetra backend. Save is currently read-only until update endpoints are released.
                    </div>

                    <div className="pt-2">
                        <button
                            type="submit"
                            className="flex h-16 w-full items-center justify-center gap-3 rounded-full bg-gradient-to-r from-primary-700 to-primary-500 text-lg font-bold text-white shadow-lg shadow-primary-500/20 transition hover:scale-[1.01] active:scale-[0.98]"
                        >
                            <span>Save Changes</span>
                            <CheckCircle2 size={20} />
                        </button>
                        <p className="mt-3 text-center text-xs text-neutral-500">
                            Update requests may require Fleetra Nigeria admin verification.
                        </p>
                    </div>
                </form>
            </main>
        </div>
    );
}
