"use client";

import { useEffect, useRef, useState } from "react";
import { logisticsApi } from "@/lib/logisticsApi";

const PUBLISH_INTERVAL_MS = 30000;

export function useDriverLocation({ enabled }) {
    const [coords, setCoords] = useState(null);
    const [error, setError] = useState(null);
    const watchIdRef = useRef(null);
    const lastPublishedRef = useRef(0);

    useEffect(() => {
        if (!enabled || typeof navigator === "undefined" || !navigator.geolocation) return undefined;

        const onSuccess = (position) => {
            const next = {
                latitude: position.coords.latitude,
                longitude: position.coords.longitude,
                accuracy: position.coords.accuracy,
                capturedAt: position.timestamp,
            };
            setCoords(next);
            setError(null);

            const now = Date.now();
            if (now - lastPublishedRef.current < PUBLISH_INTERVAL_MS) return;
            lastPublishedRef.current = now;

            logisticsApi
                .updateDriverLocation({
                    latitude: next.latitude,
                    longitude: next.longitude,
                    address: "Live GPS",
                    landmark: null,
                    lga: null,
                    state: null,
                })
                .catch(() => {
                    lastPublishedRef.current = 0;
                });
        };

        const onError = (positionError) => setError(positionError.message);

        watchIdRef.current = navigator.geolocation.watchPosition(onSuccess, onError, {
            enableHighAccuracy: true,
            maximumAge: 5000,
            timeout: 15000,
        });

        return () => {
            if (watchIdRef.current !== null) {
                navigator.geolocation.clearWatch(watchIdRef.current);
                watchIdRef.current = null;
            }
        };
    }, [enabled]);

    return { coords, error };
}
