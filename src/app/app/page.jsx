"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import RouteGuard from "@/components/RouteGuard";
import { useAuth } from "@/context/AuthContext";
import { getDashboardRoute } from "@/lib/auth";
import { hasCompletedOnboarding } from "@/lib/onboarding";

export default function AppEntryPage() {
    const { user } = useAuth();
    const router = useRouter();

    useEffect(() => {
        if (!user) {
            router.replace("/auth");
            return;
        }

        if (!hasCompletedOnboarding(user)) {
            router.replace("/onboarding/step-1");
            return;
        }

        router.replace(getDashboardRoute(user));
    }, [router, user]);

    return (
        <RouteGuard requireAuth>
            <div className="flex min-h-screen items-center justify-center bg-[linear-gradient(180deg,#f8fbe9_0%,#f8fafc_35%,#f5f7fb_100%)]">
                <div className="flex flex-col items-center gap-4 rounded-[32px] border border-neutral-100 bg-white px-10 py-12 shadow-sm">
                    <Loader2 className="animate-spin text-primary-600" size={30} />
                    <p className="text-[10px] font-black uppercase tracking-[0.2em] text-neutral-400">Preparing app</p>
                </div>
            </div>
        </RouteGuard>
    );
}
