import { API_ORIGIN } from "@/lib/api";

export const HUBS = {
    broadcast: "/hubs/broadcast",
    ride: "/hubs/ride",
};

export const broadcastEvents = [
    "DeliveryRequestCreated",
    "DriverResponseReceived",
    "DeliveryRequestCancelled",
];

export const rideEvents = [
    "RideAccepted",
    "RideCancelled",
    "DriverLocationUpdated",
    "DeliveryConfirmed",
    "PaymentUpdated",
    "WalletCredited",
];

export const buildHubUrl = (hubPath, accessToken) => {
    const url = new URL(hubPath, API_ORIGIN);
    if (accessToken) url.searchParams.set("access_token", accessToken);
    return url.toString();
};

export const realtimeGroups = {
    joinDeliveryRequest: (connection, deliveryRequestId) => connection?.invoke?.("JoinDeliveryRequest", deliveryRequestId),
    leaveDeliveryRequest: (connection, deliveryRequestId) => connection?.invoke?.("LeaveDeliveryRequest", deliveryRequestId),
    joinOrganization: (connection, organizationId) => connection?.invoke?.("JoinOrganization", organizationId),
    joinRide: (connection, rideId) => connection?.invoke?.("JoinRide", rideId),
    leaveRide: (connection, rideId) => connection?.invoke?.("LeaveRide", rideId),
};

export const bindHubEvents = (connection, handlers = {}) => {
    Object.entries(handlers).forEach(([eventName, handler]) => {
        connection?.on?.(eventName, handler);
    });

    return () => {
        Object.entries(handlers).forEach(([eventName, handler]) => {
            connection?.off?.(eventName, handler);
        });
    };
};
