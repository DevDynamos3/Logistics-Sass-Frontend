"use client";

import { useEffect, useState } from "react";
import { CreditCard, Loader2 } from "lucide-react";
import { toast } from "react-hot-toast";
import { formatEnum, logisticsApi } from "@/lib/logisticsApi";

const money = (value, currency = "NGN") => new Intl.NumberFormat("en-NG", { style: "currency", currency, maximumFractionDigits: 0 }).format(value || 0);

export default function AdminPaymentsPage() {
    const [payments, setPayments] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        logisticsApi.getAdminPayments()
            .then(setPayments)
            .catch((error) => {
                toast.error(error.message || "Could not load payments");
                setPayments([]);
            })
            .finally(() => setLoading(false));
    }, []);

    return (
        <div className="space-y-6">
            <section className="rounded-[32px] bg-[#111] p-6 text-white md:p-8">
                <CreditCard className="text-[#b7ff64]" />
                <p className="mt-5 text-[11px] font-black uppercase tracking-[0.16em] text-[#b7ff64]">Payments audit</p>
                <h1 className="mt-2 text-3xl font-black tracking-tight md:text-5xl">Escrow and Paystack trail.</h1>
            </section>
            <section className="rounded-[28px] border border-neutral-100 bg-white p-5 shadow-sm dark:border-neutral-800 dark:bg-neutral-900">
                {loading ? (
                    <div className="flex min-h-[240px] items-center justify-center"><Loader2 className="animate-spin text-primary-600" size={28} /></div>
                ) : payments.length === 0 ? (
                    <p className="rounded-2xl bg-neutral-50 p-6 text-sm text-neutral-500 dark:bg-neutral-800">No payment records returned yet.</p>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[760px] text-left text-sm">
                            <thead className="text-[10px] font-black uppercase tracking-[0.14em] text-neutral-400">
                                <tr><th className="p-3">Payment</th><th className="p-3">Ride</th><th className="p-3">Amount</th><th className="p-3">Status</th><th className="p-3">Reference</th><th className="p-3">Initiated</th></tr>
                            </thead>
                            <tbody>
                                {payments.map((payment) => (
                                    <tr key={payment.paymentId} className="border-t border-neutral-100 dark:border-neutral-800">
                                        <td className="p-3 font-bold">{payment.paymentId}</td>
                                        <td className="p-3">{payment.rideId}</td>
                                        <td className="p-3 font-black">{money(payment.amount, payment.currency)} ({payment.paymentPercentage}%)</td>
                                        <td className="p-3">{formatEnum(payment.status)}</td>
                                        <td className="p-3">{payment.paystackReference || payment.idempotencyKey}</td>
                                        <td className="p-3">{payment.initiatedAtUtc || "-"}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </section>
        </div>
    );
}
