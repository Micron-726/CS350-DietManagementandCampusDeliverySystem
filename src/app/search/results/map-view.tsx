"use client";

import "leaflet/dist/leaflet.css";
import { circleMarker, map, tileLayer, type LatLngTuple } from "leaflet";
import { useEffect, useRef } from "react";
import { useT } from "@/components/i18n/use-lang";

type Place = { id: string; name: string; lat: number; lng: number };

export default function MapView({
  places,
  user,
}: {
  places: Place[];
  user?: { lat: number; lng: number };
}) {
  const container = useRef<HTMLDivElement>(null);
  const t = useT();
  const userLabel = t("내 위치");

  useEffect(() => {
    if (!container.current || places.length === 0) return;

    // Activity keeps the map's DOM node and restarts this effect when the results are shown again.
    const instance = map(container.current, { scrollWheelZoom: true, touchZoom: true });
    const markers = places.map(({ lat, lng, name }) => ({ lat, lng, name, color: "#2563eb" }));
    if (user) markers.push({ ...user, name: userLabel, color: "#dc2626" });

    const points: LatLngTuple[] = markers.map(({ lat, lng }) => [lat, lng]);
    if (points.length > 1) instance.fitBounds(points, { padding: [30, 30] });
    else instance.setView(points[0], 16);

    tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: "&copy; OpenStreetMap contributors",
    }).addTo(instance);
    for (const { lat, lng, name, color } of markers) {
      const popup = document.createElement("span");
      popup.textContent = name;
      circleMarker([lat, lng], { radius: 9, color }).bindPopup(popup).addTo(instance);
    }

    return () => { instance.remove(); };
  }, [places, user, userLabel]);

  return places.length > 0 ? <div ref={container} className="z-0 h-72 w-full" /> : null;
}
