"use client";

import { useEffect, useState } from "react";
import { Banknote, Loader2, Send, Wallet } from "lucide-react";
import { toast } from "react-hot-toast";
import { logisticsApi, formatEnum } from "@/lib/logisticsApi";

const money = (value, currency = "NGN") => new Intl.NumberFormat("en-NG", { style: "currency", currency, maximumFractionDigits: 0 }).format(value || 0);

export default function DriverWalletPage() {
    const [wallet, setWallet] = useState(null);
    const [earnings, setEarnings] = useState(null);
    const [loading, setLoading] = useState(true);
    const [withdrawing, setWithdrawing] = useState(false);
    const [form, setForm] = useState({ amount: "", bankAccountName: "", bankAccountNumber: "", bankCode: "" });

    const load = async () => {
        try {
            const [walletData, earningsData] = await Promise.all([logisticsApi.getDriverWallet(), logisticsApi.getDriverEarnings()]);
            setWallet(walletData);
            setEarnings(earningsData);
        } catch (error) {
            toast.error(error.message || "Could not load wallet");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        load();
    }, []);

    const withdraw = async (event) => {
        event.preventDefault();
        setWithdrawing(true);
        try {
            const result = await logisticsApi.requestWithdrawal({ ...form, amount: Number(form.amount), currency: "NGN" });
            toast.success(`Withdrawal ${formatEnum(result.status)}.`);
            setForm({ amount: "", bankAccountName: "", bankAccountNumber: "", bankCode: "" });
            await load();
        } catch (error) {
            toast.error(error.message || "Could not request withdrawal");
        } finally {
            setWithdrawing(false);
        }
    };

    if (loading) {
        return <div className="flex min-h-[320px] items-center justify-center"><Loader2 className="animate-spin text-primary-600" size={32} /></div>;
    }

    return (
        <div className="mx-auto max-w-6xl space-y-6">
            <section className="rounded-[32px] bg-[#111] p-6 text-white md:p-8">
                <Wallet className="text-[#b7ff64]" size={28} />
                <p className="mt-5 text-[11px] font-black uppercase tracking-[0.16em] text-[#b7ff64]">Released wallet balance</p>
                <h1 className="mt-2 text-5xl font-black tracking-tight">{money(wallet?.balance ?? earnings?.availableWalletBalance, wallet?.currency || earnings?.currency || "NGN")}</h1>
                <p className="mt-3 text-sm text-white/70">Escrow only becomes withdrawable after both delivery confirmations release payment.</p>
            </section>

            <div className="grid gap-6 lg:grid-cols-5">
                <section className="space-y-4 lg:col-span-3">
                    <article className="rounded-[28px] border border-neutral-100 bg-white p-5 shadow-sm dark:border-neutral-800 dark:bg-neutral-900">
                        <h2 className="text-xl font-black dark:text-white">Earnings history</h2>
                        <div className="mt-5 space-y-3">
                            {(earnings?.completedRides || []).length === 0 ? (
                                <p className="text-sm text-neutral-500">No released ride earnings yet.</p>
                            ) : (
                                earnings.completedRides.map((ride) => (
                                    <div key={ride.rideId} className="rounded-2xl bg-neutral-50 p-4 dark:bg-neutral-800">
                                        <div className="flex items-start justify-between gap-3">
                                            <div>
                                                <p className="text-sm font-black dark:text-white">{ride.rideId}</p>
                                                <p className="text-xs text-neutral-500">{formatEnum(ride.rideStatus)} | {formatEnum(ride.paymentStatus)}</p>
                                            </div>
                                            <p className="font-black text-primary-700">{money(ride.amount, ride.currency)}</p>
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>
                    </article>
                    <article className="rounded-[28px] border border-neutral-100 bg-white p-5 shadow-sm dark:border-neutral-800 dark:bg-neutral-900">
                        <h2 className="text-xl font-black dark:text-white">Recent wallet entries</h2>
                        <div className="mt-5 space-y-3">
                            {(wallet?.recentEntries || []).length === 0 ? (
                                <p className="text-sm text-neutral-500">No wallet ledger entries yet.</p>
                            ) : (
                                wallet.recentEntries.map((entry) => (
                                    <div key={entry.entryId} className="flex items-center justify-between rounded-2xl bg-neutral-50 p-4 dark:bg-neutral-800">
                                        <div>
                                            <p className="font-bold dark:text-white">{entry.description}</p>
                                            <p className="text-xs text-neutral-500">{formatEnum(entry.transactionType)}</p>
                                        </div>
                                        <p className="font-black text-primary-700">{money(entry.amount, entry.currency)}</p>
                                    </div>
                                ))
                            )}
                        </div>
                    </article>
                </section>

                <aside className="lg:col-span-2">
                    <form onSubmit={withdraw} className="rounded-[28px] border border-neutral-100 bg-white p-5 shadow-sm dark:border-neutral-800 dark:bg-neutral-900">
                        <div className="mb-5 flex items-center gap-3">
                            <Banknote className="text-primary-600" />
                            <h2 className="text-xl font-black dark:text-white">Request withdrawal</h2>
                        </div>
                        <div className="space-y-3">
                            {[
                                ["amount", "Amount"],
                                ["bankAccountName", "Bank account name"],
                                ["bankAccountNumber", "Bank account number"],
                                ["bankCode", "Bank code"],
                            ].map(([field, label]) => (
                                <input key={field} required type={field === "amount" ? "number" : "text"} value={form[field]} onChange={(e) => setForm((current) => ({ ...current, [field]: e.target.value }))} placeholder={label} className="h-12 w-full rounded-xl bg-neutral-50 px-4 text-sm font-semibold outline-none focus:ring-2 focus:ring-primary-200 dark:bg-neutral-800" />
                            ))}
                        </div>
                        <button disabled={withdrawing} className="mt-4 flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-primary-600 text-xs font-black uppercase tracking-[0.14em] text-white disabled:opacity-60">
                            {withdrawing ? <Loader2 className="animate-spin" size={16} /> : <><Send size={16} /> Submit payout</>}
                        </button>
                    </form>
                </aside>
            </div>
        </div>
    );
}
