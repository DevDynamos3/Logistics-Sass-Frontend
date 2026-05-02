"use client";

import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export default function OnboardingLayout({
    backHref,
    skipHref,
    onSkip,
    step,
    total = 3,
    progressLabel,
    children,
}) {
    return (
        <div className="min-h-screen overflow-x-hidden bg-[#f9f9ff] text-[#141b2b]">
            <header className="sticky top-0 z-40 w-full bg-[#f9f9ff]/95 backdrop-blur">
                <div className="mx-auto flex h-20 w-full max-w-7xl items-center justify-between px-6 md:px-8">
                    <div className="flex items-center gap-4">
                        <Link
                            href={backHref}
                            className="flex h-10 w-10 items-center justify-center rounded-full transition-colors hover:bg-[#f1f3ff]"
                        >
                            <ArrowLeft size={18} className="text-[#006e2f]" />
                        </Link>
                        <span className="text-2xl font-black tracking-tighter text-[#006e2f]">Fleetra</span>
                    </div>

                    {onSkip ? (
                        <button
                            type="button"
                            onClick={onSkip}
                            className="rounded-xl px-4 py-2 text-sm font-semibold tracking-tight text-slate-500 transition-colors hover:bg-[#f1f3ff] hover:text-[#006e2f]"
                        >
                            Skip
                        </button>
                    ) : (
                        <Link
                            href={skipHref}
                            className="rounded-xl px-4 py-2 text-sm font-semibold tracking-tight text-slate-500 transition-colors hover:bg-[#f1f3ff] hover:text-[#006e2f]"
                        >
                            Skip
                        </Link>
                    )}
                </div>
            </header>

            {children}

            <nav className="pointer-events-none fixed bottom-0 w-full pb-10">
                <div className="pointer-events-auto flex justify-center gap-2">
                    {Array.from({ length: total }, (_, index) => {
                        const isActive = index + 1 === step;
                        return (
                            <div
                                key={index}
                                className={isActive
                                    ? "mx-1 h-1 w-8 rounded-full bg-gradient-to-r from-[#006e2f] to-[#22c55e] transition-all duration-300"
                                    : "mx-1 h-1 w-2 rounded-full bg-slate-300 opacity-80 transition-all duration-300"}
                            />
                        );
                    })}
                </div>
                <div className="mt-4 flex justify-center">
                    <span className="text-[10px] font-bold uppercase tracking-[0.12em] text-[#3d4a3d]">
                        {progressLabel || `Progress ${String(step).padStart(2, "0")} / ${String(total).padStart(2, "0")}`}
                    </span>
                </div>
            </nav>
        </div>
    );
}
