"use client";

import React, { createContext, useContext, useState } from "react";
import Cookies from "js-cookie";
import { logisticsApi } from "@/lib/logisticsApi";
import { ACCESS_TOKEN_COOKIE, REFRESH_TOKEN_COOKIE, SESSION_COOKIE } from "@/lib/api";
import { getDashboardRoute, hasAnyRole, isAdmin, isCustomer, isDriver } from "@/lib/auth";

const AuthContext = createContext();
const getInitialSession = () => {
    const savedSession = Cookies.get(SESSION_COOKIE);
    if (!savedSession) {
        return null;
    }

    try {
        return JSON.parse(savedSession);
    } catch {
        Cookies.remove(SESSION_COOKIE);
        Cookies.remove(ACCESS_TOKEN_COOKIE);
        return null;
    }
};

export function AuthProvider({ children }) {
    const [user, setUser] = useState(getInitialSession);
    const [loading] = useState(false);

    const login = async (email, password, role = "customer") => {
        const result = await logisticsApi.login({ email, password }, role);
        const accessToken = result?.accessToken;
        const userData = logisticsApi.decodeAccessToken(accessToken);
        const session = {
            ...(userData || {}),
            accessToken,
            refreshToken: result?.refreshToken,
            accessTokenExpiresAtUtc: result?.accessTokenExpiresAtUtc,
            refreshTokenExpiresAtUtc: result?.refreshTokenExpiresAtUtc,
        };

        setUser(session);
        Cookies.set(SESSION_COOKIE, JSON.stringify(session), { expires: 7 });
        Cookies.set(ACCESS_TOKEN_COOKIE, accessToken, { expires: 7 });
        if (result?.refreshToken) {
            Cookies.set(REFRESH_TOKEN_COOKIE, result.refreshToken, { expires: 14 });
        }

        return session;
    };

    const signup = async (data) => {
        return logisticsApi.registerCustomer(data);
    };

    const driverSignup = async (data) => {
        return logisticsApi.registerDriver(data);
    };

    const logout = () => {
        setUser(null);
        Cookies.remove(SESSION_COOKIE);
        Cookies.remove(ACCESS_TOKEN_COOKIE);
        Cookies.remove(REFRESH_TOKEN_COOKIE);
    };

    return (
        <AuthContext.Provider value={{ user, login, signup, driverSignup, logout, loading }}>
            {children}
        </AuthContext.Provider>
    );
}

export const useAuth = () => useContext(AuthContext);
export { getDashboardRoute, hasAnyRole, isAdmin, isCustomer, isDriver };
