import { api } from "@/lib/api";

export const formatEnum = (value) =>
    value
        ? `${value}`.replace(/([a-z0-9])([A-Z])/g, "$1 $2").replace(/[_-]/g, " ").replace(/\b\w/g, (char) => char.toUpperCase())
        : "Unknown";

const decodeJwtPayload = (token) => {
    if (!token || typeof window === "undefined") return null;
    try {
        const [, payload] = token.split(".");
        const normalized = payload.replace(/-/g, "+").replace(/_/g, "/");
        const padded = normalized.padEnd(normalized.length + ((4 - (normalized.length % 4)) % 4), "=");
        return JSON.parse(decodeURIComponent(atob(padded).split("").map((char) => `%${`00${char.charCodeAt(0).toString(16)}`.slice(-2)}`).join("")));
    } catch {
        return null;
    }
};

const normalizeRoles = (payload) => {
    const role =
        payload?.role ||
        payload?.roles ||
        payload?.["http://schemas.microsoft.com/ws/2008/06/identity/claims/role"];
    return Array.isArray(role) ? role : role ? [role] : [];
};

export const logisticsApi = {
    login: (payload) => api.post("/account/login", payload),
    registerCustomer: (payload) => api.post("/account/signup", payload),
    registerDriver: (payload) => api.post("/account/driver-signup", payload),
    refreshToken: (refreshToken) => api.post("/account/refresh-token", { refreshToken }),
    verifyEmail: (payload) => api.post("/account/verify-email", payload),
    forgotPassword: (payload) => api.post("/account/forgot-password", payload),
    resetPassword: (payload) => api.post("/account/reset-password", payload),
    deleteCurrentAccount: () => api.delete("/account/me"),

    getCustomerHome: () => api.get("/customers/home"),

    getPublicOrganizations: () => api.get("/organizations/public"),
    getPublicOrganizationUnits: (orgId) => api.get(`/organizations/${orgId}/units/public`),

    createDeliveryRequest: (payload) => api.post("/delivery-requests", payload),
    createLoadRequest: (payload) => api.post("/delivery-requests", payload),
    getDeliveryRequest: (id) => api.get(`/delivery-requests/${id}`),
    getDeliveryRequestResponses: (id) => api.get(`/delivery-requests/${id}/responses`),
    acceptDeliveryRequest: (id, driverId) => api.post(`/delivery-requests/${id}/accept/${driverId}`),
    rejectDeliveryRequestResponse: (id, driverId) => api.post(`/delivery-requests/${id}/responses/${driverId}/reject`),
    cancelDeliveryRequest: (id, reason) => api.post(`/delivery-requests/${id}/cancel`, { reason }),

    payRide: (id, paymentPercentage) => api.post(`/rides/${id}/pay`, { paymentPercentage }),
    getRide: (id) => api.get(`/rides/${id}`),
    getActiveCustomerRide: () => api.get("/rides/active"),
    confirmRideDelivery: (id) => api.post(`/rides/${id}/confirm-delivery`),
    cancelRide: (id, reason) => api.post(`/rides/${id}/cancel`, { reason }),
    updateRideLocation: (id, payload) => api.post(`/rides/${id}/location`, payload),
    getRideHistory: () => api.get("/rides/history"),

    createReview: (payload) => api.post("/reviews", payload),

    getDriverHomeSummary: () => api.get("/drivers/me"),
    getActiveDriverRide: () => api.get("/drivers/rides/active"),
    goOffline: () => api.post("/drivers/offline"),
    updateDriverLocation: (payload) => api.post("/drivers/location", payload),
    getNearbyRequests: (radiusInMeters = 20000) => api.get(api.withQuery("/drivers/nearby-requests", { radiusInMeters })),
    respondToDeliveryRequest: (requestId, payload) => api.post(`/drivers/respond/${requestId}`, payload),
    getDriverWallet: () => api.get("/drivers/wallet"),
    getDriverEarnings: () => api.get("/drivers/earnings"),
    requestWithdrawal: (payload) => api.post("/drivers/withdraw", payload),
    extendDriverSubscription: (driverId, additionalDays) => api.put(`/drivers/${driverId}/subscription`, { additionalDays }),

    createOrganization: (payload) => api.post("/organizations", payload),
    addUnitToOrganization: (orgId, payload) => api.post(`/organizations/${orgId}/units`, payload),
    getOrganizationDrivers: (orgId) => api.get(`/organizations/${orgId}/drivers`),
    getOrganizationRides: (orgId) => api.get(`/organizations/${orgId}/rides`),
    approveUnitJoinRequest: (unitId, driverId) => api.post(`/units/${unitId}/join-request/${driverId}`),

    getAdminDrivers: (filters = {}) => api.get(api.withQuery("/admin/drivers", filters)),
    getAdminRides: (filters = {}) => api.get(api.withQuery("/admin/rides", filters)),
    getAdminPayments: () => api.get("/admin/payments"),
    resolveRideDispute: (id, resolutionNote) => api.post(`/admin/rides/${id}/dispute-resolve`, { resolutionNote }),
    retryOutbox: (batchSize = 100) => api.post("/admin/outbox/retry", { batchSize }),

    async getOrganizationsWithDetails() {
        return [];
    },
    async getUnits() {
        return [];
    },
    async getDrivers(filters = {}) {
        return this.getAdminDrivers(filters);
    },
    async getDriverById(driverId) {
        const drivers = await this.getAdminDrivers();
        const driver = drivers.find((item) => item.driverId === driverId || item.userId === driverId || item.id === driverId);
        if (!driver) throw new Error("Driver profile endpoint is not exposed for this role.");
        return driver;
    },

    decodeAccessToken(accessToken) {
        const payload = decodeJwtPayload(accessToken);
        if (!payload) return null;
        return {
            id:
                payload.sub ||
                payload.nameid ||
                payload["http://schemas.xmlsoap.org/ws/2005/05/identity/claims/nameidentifier"] ||
                "",
            email:
                payload.email ||
                payload["http://schemas.xmlsoap.org/ws/2005/05/identity/claims/emailaddress"] ||
                "",
            name:
                payload.name ||
                payload.unique_name ||
                payload["http://schemas.xmlsoap.org/ws/2005/05/identity/claims/name"] ||
                "",
            roles: normalizeRoles(payload),
            expiresAt: payload.exp ? payload.exp * 1000 : null,
        };
    },
};
