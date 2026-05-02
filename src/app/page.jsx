"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import SplashScreen from "@/components/SplashScreen";
import { useAuth } from "@/context/AuthContext";
import { hasCompletedOnboarding } from "@/lib/onboarding";

const SPLASH_DELAY_MS = 1500;

export default function HomePage() {
    const { user, loading } = useAuth();
    const router = useRouter();
    const [delayComplete, setDelayComplete] = useState(false);

    useEffect(() => {
        const timer = window.setTimeout(() => {
            setDelayComplete(true);
        }, SPLASH_DELAY_MS);

        return () => window.clearTimeout(timer);
    }, []);

    useEffect(() => {
        if (!delayComplete || loading) {
            return;
        }

        if (!user) {
            router.replace("/auth");
            return;
        }

        if (!hasCompletedOnboarding(user)) {
            router.replace("/onboarding/step-1");
            return;
        }

        router.replace("/app");
    }, [delayComplete, loading, router, user]);

    return <SplashScreen progress={delayComplete ? 100 : 85} />;
}
