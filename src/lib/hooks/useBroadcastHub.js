"use client";

import { useEffect, useRef } from "react";
import { buildHub, HUB_PATHS, bindHubEvents } from "@/lib/realtime";

export function useBroadcastHub({ enabled, handlers }) {
    const handlersRef = useRef(handlers);

    useEffect(() => {
        handlersRef.current = handlers;
    }, [handlers]);

    useEffect(() => {
        if (!enabled) return undefined;

        const connection = buildHub(HUB_PATHS.broadcast);
        let mounted = true;

        const start = async () => {
            try {
                await connection.start();
            } catch {
                /* swallowed: SignalR auto-retries via withAutomaticReconnect */
            }
        };

        const unbind = bindHubEvents(connection, {
            DeliveryRequestCreated: (payload) => handlersRef.current?.onDeliveryRequestCreated?.(payload),
            DriverResponseReceived: (payload) => handlersRef.current?.onDriverResponseReceived?.(payload),
            DeliveryRequestCancelled: (payload) => handlersRef.current?.onDeliveryRequestCancelled?.(payload),
        });

        start();

        return () => {
            mounted = false;
            unbind?.();
            connection.stop().catch(() => {});
            void mounted;
        };
    }, [enabled]);
}
