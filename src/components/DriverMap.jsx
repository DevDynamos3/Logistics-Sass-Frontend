"use client";

import { useEffect, useRef, useState } from "react";

const LEAFLET_CSS = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.css";

const ensureLeafletCss = () => {
    if (typeof document === "undefined") return;
    if (document.querySelector(`link[href="${LEAFLET_CSS}"]`)) return;
    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = LEAFLET_CSS;
    document.head.appendChild(link);
};

export default function DriverMap({
    latitude,
    longitude,
    address,
    pickup,
    dropoff,
    showPulse = true,
    height = 240,
    zoom = 14,
}) {
    const containerRef = useRef(null);
    const mapRef = useRef(null);
    const driverMarkerRef = useRef(null);
    const pickupMarkerRef = useRef(null);
    const dropoffMarkerRef = useRef(null);
    const routeRef = useRef(null);
    const [ready, setReady] = useState(false);

    useEffect(() => {
        let cancelled = false;
        ensureLeafletCss();

        (async () => {
            const L = (await import("leaflet")).default;
            if (cancelled || !containerRef.current || mapRef.current) return;

            const center = latitude != null && longitude != null
                ? [latitude, longitude]
                : pickup
                    ? [pickup.latitude, pickup.longitude]
                    : [6.5244, 3.3792]; // Lagos default

            const map = L.map(containerRef.current, {
                zoomControl: false,
                attributionControl: false,
                scrollWheelZoom: false,
                dragging: true,
            }).setView(center, zoom);

            L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
                maxZoom: 19,
            }).addTo(map);

            mapRef.current = map;
            setReady(true);
        })();

        return () => {
            cancelled = true;
            if (mapRef.current) {
                mapRef.current.remove();
                mapRef.current = null;
                driverMarkerRef.current = null;
                pickupMarkerRef.current = null;
                dropoffMarkerRef.current = null;
                routeRef.current = null;
            }
        };
        /* eslint-disable-next-line react-hooks/exhaustive-deps */
    }, []);

    useEffect(() => {
        if (!ready || latitude == null || longitude == null) return;
        (async () => {
            const L = (await import("leaflet")).default;
            const map = mapRef.current;
            if (!map) return;

            const pos = [latitude, longitude];
            if (!driverMarkerRef.current) {
                const icon = L.divIcon({
                    className: "driver-pin",
                    html: `
                        <div style="position:relative;width:22px;height:22px;">
                          ${showPulse ? '<span style="position:absolute;inset:-10px;border-radius:9999px;background:rgba(255,107,26,0.30);animation:driverPulse 1.6s ease-out infinite;"></span>' : ""}
                          <span style="position:absolute;inset:0;border-radius:9999px;background:#ff6b1a;border:3px solid #fff;box-shadow:0 0 12px rgba(255,107,26,0.65);"></span>
                        </div>
                    `,
                    iconSize: [22, 22],
                    iconAnchor: [11, 11],
                });
                driverMarkerRef.current = L.marker(pos, { icon }).addTo(map);
                if (address) driverMarkerRef.current.bindPopup(address);
                map.setView(pos, zoom, { animate: true });
            } else {
                driverMarkerRef.current.setLatLng(pos);
                map.panTo(pos, { animate: true, duration: 1.0 });
            }
        })();
    }, [ready, latitude, longitude, address, showPulse, zoom]);

    useEffect(() => {
        if (!ready || (!pickup && !dropoff)) return;
        (async () => {
            const L = (await import("leaflet")).default;
            const map = mapRef.current;
            if (!map) return;

            const dotIcon = (color) =>
                L.divIcon({
                    className: "stop-pin",
                    html: `<span style="display:block;width:14px;height:14px;border-radius:9999px;background:${color};border:3px solid #fff;box-shadow:0 0 0 1px rgba(0,0,0,0.06);"></span>`,
                    iconSize: [14, 14],
                    iconAnchor: [7, 7],
                });

            if (pickup) {
                const pos = [pickup.latitude, pickup.longitude];
                if (!pickupMarkerRef.current) {
                    pickupMarkerRef.current = L.marker(pos, { icon: dotIcon("#22c55e") }).addTo(map);
                    if (pickup.address) pickupMarkerRef.current.bindPopup(`Pickup: ${pickup.address}`);
                } else {
                    pickupMarkerRef.current.setLatLng(pos);
                }
            }

            if (dropoff) {
                const pos = [dropoff.latitude, dropoff.longitude];
                if (!dropoffMarkerRef.current) {
                    dropoffMarkerRef.current = L.marker(pos, { icon: dotIcon("#ef4444") }).addTo(map);
                    if (dropoff.address) dropoffMarkerRef.current.bindPopup(`Dropoff: ${dropoff.address}`);
                } else {
                    dropoffMarkerRef.current.setLatLng(pos);
                }
            }

            if (pickup && dropoff) {
                const line = [
                    [pickup.latitude, pickup.longitude],
                    [dropoff.latitude, dropoff.longitude],
                ];
                if (routeRef.current) {
                    routeRef.current.setLatLngs(line);
                } else {
                    routeRef.current = L.polyline(line, {
                        color: "#ff6b1a",
                        weight: 4,
                        opacity: 0.85,
                        dashArray: "8 8",
                    }).addTo(map);
                }
                map.fitBounds(line, { padding: [40, 40], animate: true });
            }
        })();
    }, [ready, pickup, dropoff]);

    return (
        <>
            <style jsx global>{`
                @keyframes driverPulse {
                    0% { transform: scale(0.7); opacity: 0.7; }
                    100% { transform: scale(2.4); opacity: 0; }
                }
                .leaflet-container { background: #1a1a1a; }
            `}</style>
            <div
                ref={containerRef}
                style={{ height }}
                className="w-full overflow-hidden rounded-2xl border border-neutral-800"
            />
        </>
    );
}
