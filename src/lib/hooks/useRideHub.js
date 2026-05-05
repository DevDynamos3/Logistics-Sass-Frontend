"use client";

import { useEffect, useRef } from "react";
import { buildHub, HUB_PATHS, bindHubEvents, realtimeGroups } from "@/lib/realtime";

export function useRideHub({ enabled, rideId, handlers }) {
    const handlersRef = useRef(handlers);

    useEffect(() => {
        handlersRef.current = handlers;
    }, [handlers]);

    useEffect(() => {
        if (!enabled) return undefined;

        const connection = buildHub(HUB_PATHS.ride);
        let stopped = false;

        const unbind = bindHubEvents(connection, {
            RideAccepted: (payload) => handlersRef.current?.onRideAccepted?.(payload),
            RideCancelled: (payload) => handlersRef.current?.onRideCancelled?.(payload),
            DriverLocationUpdated: (payload) => handlersRef.current?.onDriverLocationUpdated?.(payload),
            DeliveryConfirmed: (payload) => handlersRef.current?.onDeliveryConfirmed?.(payload),
            PaymentUpdated: (payload) => handlersRef.current?.onPaymentUpdated?.(payload),
            WalletCredited: (payload) => handlersRef.current?.onWalletCredited?.(payload),
        });

        const start = async () => {
            try {
                await connection.start();
                if (!stopped && rideId) {
                    await realtimeGroups.joinRide(connection, rideId);
                }
            } catch {
                /* Reconnect is handled by SignalR. Polling remains the screen fallback. */
            }
        };

        start();

        return () => {
            stopped = true;
            if (rideId) {
                realtimeGroups.leaveRide(connection, rideId).catch(() => {});
            }
            unbind?.();
            connection.stop().catch(() => {});
        };
    }, [enabled, rideId]);
}
