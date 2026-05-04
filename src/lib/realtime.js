import { HubConnectionBuilder, HttpTransportType, LogLevel } from "@microsoft/signalr";
import Cookies from "js-cookie";
import { ACCESS_TOKEN_COOKIE, API_ORIGIN } from "@/lib/api";

export const HUB_PATHS = {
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

export const buildHub = (hubPath) => {
    const url = new URL(hubPath, API_ORIGIN).toString();
    return new HubConnectionBuilder()
        .withUrl(url, {
            accessTokenFactory: () => Cookies.get(ACCESS_TOKEN_COOKIE) || "",
            transport: HttpTransportType.WebSockets | HttpTransportType.LongPolling,
        })
        .withAutomaticReconnect()
        .configureLogging(LogLevel.Warning)
        .build();
};

export const realtimeGroups = {
    joinDeliveryRequest: (connection, deliveryRequestId) => connection?.invoke?.("JoinDeliveryRequest", deliveryRequestId),
    leaveDeliveryRequest: (connection, deliveryRequestId) => connection?.invoke?.("LeaveDeliveryRequest", deliveryRequestId),
    joinOrganization: (connection, organizationId) => connection?.invoke?.("JoinOrganization", organizationId),
    joinRide: (connection, rideId) => connection?.invoke?.("JoinRide", rideId),
    leaveRide: (connection, rideId) => connection?.invoke?.("LeaveRide", rideId),
};

export const bindHubEvents = (connection, handlers = {}) => {
    Object.entries(handlers).forEach(([eventName, handler]) => connection?.on?.(eventName, handler));
    return () => Object.entries(handlers).forEach(([eventName, handler]) => connection?.off?.(eventName, handler));
};
