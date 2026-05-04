"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { CalendarDays, Loader2, Send, Wallet, X } from "lucide-react";
import { toast } from "react-hot-toast";
import { logisticsApi } from "@/lib/logisticsApi";

const formatMoney = (amount, currency = "NGN") =>
    new Intl.NumberFormat("en-NG", { style: "currency", currency, maximumFractionDigits: 0 }).format(amount || 0);

const startOfDay = (date) => {
    const result = new Date(date);
    result.setHours(0, 0, 0, 0);
    return result;
};

const buildBuckets = (rides, days, currency) => {
    const buckets = Array.from({ length: days }, (_, index) => {
        const date = startOfDay(new Date());
        date.setDate(date.getDate() - (days - 1 - index));
        return { label: date.toLocaleDateString("en-NG", { weekday: "short" }), date, total: 0 };
    });

    for (const ride of rides) {
        if (!ride?.releasedAtUtc) continue;
        const released = startOfDay(new Date(ride.releasedAtUtc));
        const bucket = buckets.find((b) => b.date.getTime() === released.getTime());
        if (bucket) bucket.total += ride.amount || 0;
    }

    const max = Math.max(1, ...buckets.map((b) => b.total));
    return { buckets, max, currency };
};

function WithdrawModal({ open, onClose, balance, currency, onSubmitted }) {
    const [form, setForm] = useState({ amount: "", bankAccountName: "", bankAccountNumber: "", bankCode: "" });
    const [submitting, setSubmitting] = useState(false);

    if (!open) return null;

    const update = (field) => (event) => setForm((current) => ({ ...current, [field]: event.target.value }));

    const submit = async (event) => {
        event.preventDefault();
        const amount = Number(form.amount);
        if (!amount || amount <= 0) {
            toast.error("Enter a valid amount.");
            return;
        }
        if (amount > balance) {
            toast.error("Amount exceeds available balance.");
            return;
        }
        setSubmitting(true);
        try {
            await logisticsApi.requestWithdrawal({ ...form, amount, currency });
            toast.success("Withdrawal request sent.");
            onSubmitted?.();
            onClose();
        } catch (error) {
            toast.error(error.message || "Could not request withdrawal");
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="fixed inset-0 z-40 flex items-end sm:items-center sm:justify-center">
            <div role="presentation" onClick={onClose} className="absolute inset-0 bg-black/50 backdrop-blur-sm" />
            <form
                onSubmit={submit}
                className="relative z-10 w-full max-w-md rounded-t-3xl bg-white p-5 shadow-2xl sm:rounded-3xl"
            >
                <div className="flex items-start justify-between">
                    <div>
                        <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#ff6b1a]">Request Withdrawal</p>
                        <p className="mt-1 text-base font-bold">Available {formatMoney(balance, currency)}</p>
                    </div>
                    <button
                        type="button"
                        onClick={onClose}
                        aria-label="Close"
                        className="flex h-9 w-9 items-center justify-center rounded-full bg-neutral-100 text-neutral-500"
                    >
                        <X size={16} />
                    </button>
                </div>

                <div className="mt-4 space-y-3">
                    {[
                        { id: "amount", label: "Amount", type: "number", placeholder: "0.00" },
                        { id: "bankAccountName", label: "Account name", type: "text", placeholder: "John Doe" },
                        { id: "bankAccountNumber", label: "Account number", type: "text", placeholder: "1234567890" },
                        { id: "bankCode", label: "Bank code", type: "text", placeholder: "058" },
                    ].map((field) => (
                        <div key={field.id}>
                            <label className="mb-1 block text-xs font-semibold text-neutral-600">{field.label}</label>
                            <input
                                required
                                type={field.type}
                                value={form[field.id]}
                                onChange={update(field.id)}
                                placeholder={field.placeholder}
                                className="h-11 w-full rounded-xl border border-neutral-200 bg-white px-3 text-sm font-medium outline-none focus:border-[#ff6b1a]"
                            />
                        </div>
                    ))}
                </div>

                <button
                    type="submit"
                    disabled={submitting}
                    className="mt-5 flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#ff6b1a] text-sm font-bold text-white shadow-[0_0_20px_rgba(255,107,26,0.35)] transition hover:brightness-110 disabled:opacity-70"
                >
                    {submitting ? <Loader2 size={18} className="animate-spin" /> : <><Send size={16} /> Submit payout</>}
                </button>
            </form>
        </div>
    );
}

export default function DriverWalletPage() {
    const [wallet, setWallet] = useState(null);
    const [earnings, setEarnings] = useState(null);
    const [loading, setLoading] = useState(true);
    const [withdrawOpen, setWithdrawOpen] = useState(false);

    const refresh = useCallback(async () => {
        try {
            const [walletData, earningsData] = await Promise.all([
                logisticsApi.getDriverWallet(),
                logisticsApi.getDriverEarnings(),
            ]);
            setWallet(walletData);
            setEarnings(earningsData);
        } catch (error) {
            toast.error(error.message || "Could not load wallet");
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        refresh();
    }, [refresh]);

    const currency = wallet?.currency || earnings?.currency || "NGN";
    const balance = wallet?.balance ?? earnings?.availableWalletBalance ?? 0;
    const completedRides = useMemo(() => earnings?.completedRides || [], [earnings]);

    const today = useMemo(() => buildBuckets(completedRides, 6, currency), [completedRides, currency]);
    const week = useMemo(() => buildBuckets(completedRides, 7, currency), [completedRides, currency]);

    const todayTotal = today.buckets[today.buckets.length - 1]?.total || 0;
    const weekTotal = week.buckets.reduce((sum, b) => sum + b.total, 0);

    if (loading) {
        return (
            <div className="flex min-h-[60vh] items-center justify-center">
                <Loader2 className="animate-spin text-[#ff6b1a]" size={28} />
            </div>
        );
    }

    return (
        <div className="space-y-5 px-4 pt-5">
            <header>
                <h1 className="text-2xl font-black tracking-tight">Wallet</h1>
                <p className="text-sm text-neutral-500">Manage your earnings and withdrawals.</p>
            </header>

            <section className="rounded-3xl bg-gradient-to-br from-[#ff6b1a] to-[#ff8c4a] p-5 text-white shadow-[0_20px_40px_rgba(255,107,26,0.25)]">
                <div className="flex items-center gap-2 text-[11px] font-black uppercase tracking-[0.2em] opacity-90">
                    <Wallet size={14} /> Available Balance
                </div>
                <p className="mt-3 text-4xl font-black tracking-tight">{formatMoney(balance, currency)}</p>
                <button
                    type="button"
                    onClick={() => setWithdrawOpen(true)}
                    className="mt-5 flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-white text-sm font-bold text-[#ff6b1a]"
                >
                    <Send size={16} /> Withdraw Funds
                </button>
            </section>

            <EarningsCard title="Today's Earnings" total={todayTotal} buckets={today.buckets} max={today.max} currency={currency} />
            <EarningsCard title="This Week" total={weekTotal} buckets={week.buckets} max={week.max} currency={currency} />

            <section className="rounded-2xl border border-neutral-200 bg-white p-4 shadow-sm">
                <h2 className="text-sm font-bold text-neutral-900">Recent activity</h2>
                {completedRides.length === 0 ? (
                    <p className="mt-2 text-sm text-neutral-500">No released ride earnings yet.</p>
                ) : (
                    <ul className="mt-3 divide-y divide-neutral-100">
                        {completedRides.slice(0, 8).map((ride) => (
                            <li key={ride.rideId} className="flex items-center justify-between py-2 text-sm">
                                <div className="min-w-0">
                                    <p className="truncate font-semibold text-neutral-900">{ride.rideStatus}</p>
                                    <p className="text-xs text-neutral-500">
                                        {ride.releasedAtUtc ? new Date(ride.releasedAtUtc).toLocaleDateString("en-NG") : "Pending release"}
                                    </p>
                                </div>
                                <p className="font-black text-[#ff6b1a]">{formatMoney(ride.amount, ride.currency || currency)}</p>
                            </li>
                        ))}
                    </ul>
                )}
            </section>

            <WithdrawModal
                open={withdrawOpen}
                onClose={() => setWithdrawOpen(false)}
                balance={balance}
                currency={currency}
                onSubmitted={refresh}
            />
        </div>
    );
}

function EarningsCard({ title, total, buckets, max, currency }) {
    return (
        <section className="rounded-2xl border border-neutral-200 bg-white p-4 shadow-sm">
            <div className="flex items-center justify-between">
                <div>
                    <h3 className="text-base font-bold text-neutral-900">{title}</h3>
                    <p className="mt-0.5 text-lg font-black text-neutral-900">{formatMoney(total, currency)}</p>
                </div>
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-orange-100 text-[#ff6b1a]">
                    <CalendarDays size={16} />
                </div>
            </div>
            <div className="mt-3 flex h-20 items-end gap-2 border-t border-neutral-100 pt-3">
                {buckets.map((bucket, index) => {
                    const isLast = index === buckets.length - 1;
                    const height = (bucket.total / max) * 100;
                    const minHeight = bucket.total > 0 ? 8 : 6;
                    return (
                        <div key={`${bucket.label}-${index}`} className="flex flex-1 flex-col items-center gap-1">
                            <div
                                className={`w-full rounded-md transition-all ${
                                    isLast || bucket.total === max ? "bg-[#ff6b1a]" : "bg-orange-200"
                                }`}
                                style={{ height: `${Math.max(minHeight, height)}%` }}
                            />
                        </div>
                    );
                })}
            </div>
        </section>
    );
}
