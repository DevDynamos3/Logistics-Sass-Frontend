"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import {
    User,
    ArrowRight,
    Loader2,
    Phone,
    MapPin,
    IdCard,
    Building2,
    Truck,
    ChevronLeft,
    Camera,
    Info,
    CheckCircle2,
    Mail,
    Lock
} from "lucide-react";
import { motion } from "framer-motion";
import { toast } from "react-hot-toast";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { logisticsApi } from "@/lib/logisticsApi";

export default function RegisterDriver() {
    const router = useRouter();
    const [loading, setLoading] = useState(false);
    const [organizations, setOrganizations] = useState([]);
    const [formData, setFormData] = useState({
        fullName: "",
        email: "",
        password: "",
        phoneNumber: "",
        address: "",
        bio: "",
        profileImage: "",
        organization: "",
        unitId: ""
    });

    useEffect(() => {
        const loadOrganizations = async () => {
            try {
                const data = await logisticsApi.getPublicOrganizations();
                setOrganizations(data);
            } catch {
                setOrganizations([]);
            }
        };

        loadOrganizations();
    }, []);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData((current) => ({ ...current, [name]: value }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            await logisticsApi.registerDriver({
                email: formData.email,
                password: formData.password,
                fullName: formData.fullName,
                phoneNumber: formData.phoneNumber,
                address: formData.address,
                bio: formData.bio,
                profileImage: formData.profileImage,
                unitId: formData.unitId || null,
            });
            toast.success("Driver registered successfully!");
            router.push("/super-admin/drivers");
        } catch (error) {
            toast.error(error.message || "Failed to register driver");
        } finally {
            setLoading(false);
        }
    };

    const inputClasses = "w-full h-14 md:h-16 bg-neutral-50 dark:bg-neutral-800 rounded-[24px] pl-14 md:pl-16 pr-6 font-semibold border border-neutral-200 dark:border-neutral-700 focus:border-primary-600 outline-none transition-all shadow-inner focus:shadow-lg focus:shadow-primary-600/10 appearance-none text-sm md:text-base";
    const iconClasses = "text-neutral-400 group-focus-within:text-primary-600 transition-colors";
    const labelClasses = "text-[10px] font-black uppercase tracking-widest text-neutral-500 mb-2 ml-4 block";

    return (
        <div className="max-w-7xl mx-auto overflow-y-auto space-y-8">
            <Link href="/super-admin/drivers" className="flex items-center gap-2 text-neutral-400 font-black uppercase tracking-widest text-[10px] hover:text-primary-600 transition-colors w-fit">
                <ChevronLeft size={16} strokeWidth={3} />
                Back to Fleet
            </Link>

            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
                <div>
                    <h1 className="text-3xl md:text-4xl font-black tracking-tight text-neutral-900 dark:text-white">Register Driver</h1>
                    <p className="text-neutral-500 font-bold uppercase tracking-widest text-[11px] mt-2">Onboard new personnel with the live backend contract</p>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                <div className="lg:col-span-8 bg-white dark:bg-neutral-900 rounded-[40px] p-6 md:p-10 border border-neutral-100 dark:border-neutral-800 shadow-xl relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-64 h-64 bg-primary-600/5 blur-3xl rounded-full -mr-20 -mt-20 pointer-events-none"></div>

                    <form onSubmit={handleSubmit} className="space-y-10 relative">
                        <div className="space-y-6">
                            <h3 className="text-sm font-black uppercase tracking-widest text-primary-600 flex items-center gap-2">
                                <span className="w-8 h-[2px] bg-primary-600"></span> Personal Details
                            </h3>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div className="md:col-span-2 flex justify-center mb-4">
                                    <div className="relative group">
                                        <div className="w-24 h-24 rounded-[32px] bg-neutral-100 dark:bg-neutral-800 border-2 border-dashed border-neutral-300 dark:border-neutral-700 flex flex-col items-center justify-center text-neutral-400">
                                            <Camera size={24} />
                                            <span className="text-[8px] font-black uppercase tracking-widest mt-2">Image URL</span>
                                        </div>
                                    </div>
                                </div>

                                <div className="space-y-1">
                                    <label className={labelClasses}>Full Name</label>
                                    <div className="relative group">
                                        <div className="absolute inset-y-0 left-0 pl-5 md:pl-6 flex items-center pointer-events-none">
                                            <User size={18} className={iconClasses} />
                                        </div>
                                        <input name="fullName" required value={formData.fullName} onChange={handleChange} placeholder="e.g. John Doe" className={inputClasses} />
                                    </div>
                                </div>

                                <div className="space-y-1">
                                    <label className={labelClasses}>Phone Number</label>
                                    <div className="relative group">
                                        <div className="absolute inset-y-0 left-0 pl-5 md:pl-6 flex items-center pointer-events-none">
                                            <Phone size={18} className={iconClasses} />
                                        </div>
                                        <input name="phoneNumber" required value={formData.phoneNumber} onChange={handleChange} placeholder="e.g. +234 812 345 6789" className={inputClasses} />
                                    </div>
                                </div>

                                <div className="space-y-1">
                                    <label className={labelClasses}>Email Address</label>
                                    <div className="relative group">
                                        <div className="absolute inset-y-0 left-0 pl-5 md:pl-6 flex items-center pointer-events-none">
                                            <Mail size={18} className={iconClasses} />
                                        </div>
                                        <input type="email" name="email" required value={formData.email} onChange={handleChange} placeholder="e.g. driver@fleetra.com" className={inputClasses} />
                                    </div>
                                </div>

                                <div className="space-y-1">
                                    <label className={labelClasses}>Temporary Password</label>
                                    <div className="relative group">
                                        <div className="absolute inset-y-0 left-0 pl-5 md:pl-6 flex items-center pointer-events-none">
                                            <Lock size={18} className={iconClasses} />
                                        </div>
                                        <input type="password" name="password" required value={formData.password} onChange={handleChange} placeholder="Minimum 4 characters" className={inputClasses} />
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="space-y-6">
                            <h3 className="text-sm font-black uppercase tracking-widest text-primary-600 flex items-center gap-2">
                                <span className="w-8 h-[2px] bg-primary-600"></span> Assignment
                            </h3>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div className="space-y-1 md:col-span-2">
                                    <label className={labelClasses}>Organization</label>
                                    <div className="relative group">
                                        <div className="absolute inset-y-0 left-0 pl-5 md:pl-6 flex items-center pointer-events-none">
                                            <Building2 size={18} className={iconClasses} />
                                        </div>
                                        <select name="organization" value={formData.organization} onChange={handleChange} className={inputClasses}>
                                            <option value="">Select Organization</option>
                                            {organizations.map((org) => (
                                                <option key={org.id} value={org.name}>{org.name}</option>
                                            ))}
                                        </select>
                                    </div>
                                </div>

                                <div className="space-y-1 md:col-span-2">
                                    <label className={labelClasses}>Assigned Unit ID</label>
                                    <div className="relative group">
                                        <div className="absolute inset-y-0 left-0 pl-5 md:pl-6 flex items-center pointer-events-none">
                                            <MapPin size={18} className={iconClasses} />
                                        </div>
                                        <input name="unitId" value={formData.unitId} onChange={handleChange} placeholder="Paste unit GUID if assigning immediately" className={inputClasses} />
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="space-y-6">
                            <h3 className="text-sm font-black uppercase tracking-widest text-primary-600 flex items-center gap-2">
                                <span className="w-8 h-[2px] bg-primary-600"></span> Driver Profile
                            </h3>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div className="space-y-1 md:col-span-2">
                                    <label className={labelClasses}>Residential Address</label>
                                    <div className="relative group">
                                        <div className="absolute inset-y-0 left-0 pl-5 md:pl-6 flex items-center pointer-events-none">
                                            <Truck size={18} className={iconClasses} />
                                        </div>
                                        <input name="address" required value={formData.address} onChange={handleChange} placeholder="Driver address" className={inputClasses} />
                                    </div>
                                </div>

                                <div className="space-y-1 md:col-span-2">
                                    <label className={labelClasses}>Short Bio</label>
                                    <div className="relative group">
                                        <div className="absolute left-0 top-0 pl-5 md:pl-6 pt-5 pointer-events-none">
                                            <Info size={18} className={iconClasses} />
                                        </div>
                                        <textarea name="bio" required rows={4} value={formData.bio} onChange={handleChange} placeholder="Experience, specialties, and operational notes" className={`${inputClasses} h-auto py-5 pt-5 resize-none`} />
                                    </div>
                                </div>

                                <div className="space-y-1 md:col-span-2">
                                    <label className={labelClasses}>Profile Image URL</label>
                                    <div className="relative group">
                                        <div className="absolute inset-y-0 left-0 pl-5 md:pl-6 flex items-center pointer-events-none">
                                            <Camera size={18} className={iconClasses} />
                                        </div>
                                        <input name="profileImage" required value={formData.profileImage} onChange={handleChange} placeholder="https://example.com/avatar.jpg" className={inputClasses} />
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="pt-8 flex justify-end">
                            <motion.button
                                whileTap={{ scale: 0.98 }}
                                disabled={loading}
                                className="h-14 px-10 md:h-16 md:px-12 bg-primary-600 text-white rounded-[24px] font-black uppercase tracking-[0.2em] text-[10px] shadow-2xl shadow-primary-600/40 flex items-center justify-center gap-4 transition-all disabled:opacity-70 group w-full md:w-auto"
                            >
                                {loading ? <Loader2 className="animate-spin" size={20} /> : <>
                                    Confirm Registration
                                    <ArrowRight size={18} strokeWidth={3} className="group-hover:translate-x-1 transition-transform" />
                                </>}
                            </motion.button>
                        </div>
                    </form>
                </div>

                <div className="hidden lg:block lg:col-span-4 space-y-6 sticky top-24">
                    <div className="p-6 bg-white dark:bg-neutral-900 rounded-[32px] border border-neutral-100 dark:border-neutral-800 shadow-xl">
                        <div className="flex items-center justify-between mb-6">
                            <h3 className="text-[10px] font-black uppercase tracking-widest text-neutral-400">Live Card Preview</h3>
                            <span className="px-3 py-1 bg-green-100 text-green-600 dark:bg-green-900/20 rounded-full text-[9px] font-black uppercase tracking-widest">Pending</span>
                        </div>

                        <div className="flex flex-col items-center text-center p-4 bg-neutral-50 dark:bg-neutral-800/50 rounded-3xl border border-neutral-100 dark:border-neutral-800">
                            <div className="w-20 h-20 rounded-2xl bg-neutral-200 dark:bg-neutral-700 mb-4 flex items-center justify-center overflow-hidden">
                                {formData.profileImage ? (
                                    <div className="relative h-full w-full">
                                        <Image src={formData.profileImage} alt="Preview" fill sizes="80px" className="object-cover" />
                                    </div>
                                ) : (
                                    <User size={32} className="text-neutral-400" />
                                )}
                            </div>
                            <h4 className="text-lg font-black dark:text-white uppercase tracking-tight mb-1">{formData.fullName || "Driver Name"}</h4>
                            <p className="text-[10px] font-bold text-neutral-400 normal-case tracking-wide bg-white dark:bg-neutral-800 px-3 py-1 rounded-lg border border-neutral-100 dark:border-neutral-700 shadow-sm">
                                {formData.email || "driver@email.com"}
                            </p>

                            <div className="w-full h-[1px] bg-neutral-200 dark:bg-neutral-700 my-6"></div>

                            <div className="w-full grid grid-cols-2 gap-4">
                                <div className="text-left">
                                    <p className="text-[9px] font-bold text-neutral-400 uppercase tracking-widest mb-1">Assigned To</p>
                                    <p className="text-[10px] font-black dark:text-white uppercase tracking-tighter truncate">{formData.organization || "Unassigned"}</p>
                                </div>
                                <div className="text-right">
                                    <p className="text-[9px] font-bold text-neutral-400 uppercase tracking-widest mb-1">Unit ID</p>
                                    <p className="text-[10px] font-black dark:text-white uppercase tracking-tighter truncate">{formData.unitId || "Optional"}</p>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="p-6 bg-primary-600 text-white rounded-[32px] shadow-xl shadow-primary-600/20 relative overflow-hidden">
                        <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -mr-10 -mt-10 blur-2xl"></div>
                        <Info size={24} className="mb-4 text-white/80" />
                        <h3 className="text-lg font-black uppercase tracking-tight mb-2">Driver Onboarding</h3>
                        <p className="text-[11px] font-medium leading-relaxed opacity-80 mb-6">
                            This form now follows the live backend contract. The current API supports core identity and assignment fields, but not license or vehicle metadata yet.
                        </p>

                        <div className="space-y-3">
                            <div className="flex items-center gap-2">
                                <CheckCircle2 size={14} className="text-white" />
                                <span className="text-[10px] font-bold uppercase tracking-widest opacity-80">Email Verification Required</span>
                            </div>
                            <div className="flex items-center gap-2">
                                <CheckCircle2 size={14} className="text-white" />
                                <span className="text-[10px] font-bold uppercase tracking-widest opacity-80">Unit ID Optional</span>
                            </div>
                            <div className="flex items-center gap-2">
                                <CheckCircle2 size={14} className="text-white" />
                                <span className="text-[10px] font-bold uppercase tracking-widest opacity-80">Vehicle Fields Not Yet Exposed By API</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
