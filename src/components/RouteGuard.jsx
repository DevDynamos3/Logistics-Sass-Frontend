"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { getDashboardRoute, hasAnyRole } from "@/lib/auth";

export default function RouteGuard({
    children,
    requireAuth = false,
    allowedRoles = null,
    redirectAuthenticatedToDashboard = false,
}) {
    const { user, loading } = useAuth();
    const router = useRouter();
    const pathname = usePathname();

    useEffect(() => {
        if (loading) {
            return;
        }

        if (redirectAuthenticatedToDashboard && user) {
            const target = getDashboardRoute(user);
            if (pathname !== target) {
                router.replace(target);
            }
            return;
        }

        if (requireAuth && !user) {
            router.replace("/login");
            return;
        }

        if (user && allowedRoles && !hasAnyRole(user, allowedRoles)) {
            router.replace(getDashboardRoute(user));
        }
    }, [allowedRoles, loading, pathname, redirectAuthenticatedToDashboard, requireAuth, router, user]);

    if (loading) {
        return (
            <div className="flex min-h-screen items-center justify-center bg-neutral-50 dark:bg-black">
                <div className="flex flex-col items-center gap-4 rounded-[32px] border border-neutral-100 bg-white px-10 py-12 shadow-sm dark:border-neutral-800 dark:bg-neutral-900">
                    <Loader2 className="animate-spin text-primary-600" size={30} />
                    <p className="text-[10px] font-black uppercase tracking-[0.2em] text-neutral-400">Securing route</p>
                </div>
            </div>
        );
    }

    if ((requireAuth && !user) || (redirectAuthenticatedToDashboard && user) || (user && allowedRoles && !hasAnyRole(user, allowedRoles))) {
        return null;
    }

    return children;
}
