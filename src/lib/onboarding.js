"use client";

import Cookies from "js-cookie";

const ONBOARDING_COOKIE = "fleetra_onboarded";

export const hasCompletedOnboarding = (user) => {
    if (!user) {
        return false;
    }

    if (typeof user.onboarded === "boolean") {
        return user.onboarded;
    }

    const cookieValue = Cookies.get(ONBOARDING_COOKIE);
    if (cookieValue === "true") {
        return true;
    }

    if (cookieValue === "false") {
        return false;
    }

    // TODO: Replace this fallback once the backend exposes onboarding completion in the session/JWT payload.
    return true;
};

export const setOnboardingCompleted = (value = true) => {
    Cookies.set(ONBOARDING_COOKIE, value ? "true" : "false", { expires: 30 });
};
