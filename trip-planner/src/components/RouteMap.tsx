import React, { useEffect, useRef } from 'react';
import L from 'leaflet';
import { RouteOption, RouteLeg, CityLocation } from '../types/trip';

interface RouteMapProps {
  origin: CityLocation;
  destination: CityLocation;
  selectedRoute: RouteOption | null;
  selectedLeg: RouteLeg | null;
}

export const RouteMap: React.FC<RouteMapProps> = ({
  origin,
  destination,
  selectedRoute,
  selectedLeg,
}) => {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const layersGroupRef = useRef<L.FeatureGroup | null>(null);

  useEffect(() => {
    if (!mapContainerRef.current) return;

    if (!mapInstanceRef.current) {
      const map = L.map(mapContainerRef.current, {
        center: [(origin.lat + destination.lat) / 2, (origin.lon + destination.lon) / 2],
        zoom: 5,
        zoomControl: true,
        attributionControl: false,
      });

      // Standard clean OpenStreetMap tiles
      L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
        maxZoom: 19,
        attribution: '&copy; OpenStreetMap contributors',
      }).addTo(map);

      const group = L.featureGroup().addTo(map);
      layersGroupRef.current = group;
      mapInstanceRef.current = map;
    }

    const map = mapInstanceRef.current;
    const group = layersGroupRef.current;
    if (!map || !group) return;

    group.clearLayers();

    // Custom Map Pin Generator
    const createPin = (color: string, label: string, isSmall = false) => {
      const size = isSmall ? 22 : 30;
      return L.divIcon({
        className: 'custom-map-pin',
        html: `
          <div style="
            background: ${color};
            color: white;
            width: ${size}px;
            height: ${size}px;
            border-radius: 50% 50% 50% 0;
            transform: rotate(-45deg);
            display: flex;
            align-items: center;
            justify-content: center;
            box-shadow: 0 4px 10px rgba(0,0,0,0.3);
            border: 2px solid white;
          ">
            <span style="transform: rotate(45deg); font-size: ${isSmall ? '9px' : '11px'}; font-weight: 800;">${label}</span>
          </div>
        `,
        iconSize: [size, size],
        iconAnchor: [size / 2, size],
      });
    };

    // Add Origin Marker A
    const originMarker = L.marker([origin.lat, origin.lon], {
      icon: createPin('#10b981', 'A'),
    }).bindPopup(`<b>From:</b> ${origin.fullName || origin.name}`);
    group.addLayer(originMarker);

    // Add Destination Marker B
    const destMarker = L.marker([destination.lat, destination.lon], {
      icon: createPin('#ef4444', 'B'),
    }).bindPopup(`<b>To:</b> ${destination.fullName || destination.name}`);
    group.addLayer(destMarker);

    // Plot Route Legs
    if (selectedRoute) {
      selectedRoute.legs.forEach((leg) => {
        const isLegActive = selectedLeg ? selectedLeg.id === leg.id : false;
        let color = '#4f46e5'; // Train: Indigo
        let dashArray = undefined;
        let weight = isLegActive ? 6 : 4;

        if (leg.mode === 'flight') {
          color = '#0284c7'; // Flight: Sky Blue
          dashArray = '6, 8';
          weight = isLegActive ? 5 : 3.5;
        } else if (leg.mode === 'bus') {
          color = '#d97706'; // Bus: Amber
        } else if (leg.mode === 'drive') {
          color = '#059669'; // Drive: Emerald
        } else if (leg.mode === 'ferry') {
          color = '#0d9488'; // Ferry: Teal
          dashArray = '4, 6';
        } else if (leg.mode === 'trek') {
          color = '#15803d'; // Trek: Forest Green
          dashArray = '3, 5';
          weight = isLegActive ? 6 : 4;
        } else if (leg.mode === 'transfer') {
          color = '#64748b'; // Transfer: Slate
          dashArray = '3, 4';
          weight = 3;
        }

        const pathCoords = leg.pathCoordinates || [leg.fromCoords, leg.toCoords];
        const polyline = L.polyline(pathCoords, {
          color,
          weight,
          opacity: isLegActive ? 1 : 0.85,
          dashArray,
          lineCap: 'round',
          lineJoin: 'round',
        });

        polyline.bindPopup(`
          <div style="font-family: inherit; font-size: 12px;">
            <b style="color: ${color}; text-transform: uppercase;">${leg.mode}</b>: ${leg.fromName} → ${leg.toName}<br/>
            <b>Operator:</b> ${leg.operatorName}<br/>
            <b>Duration:</b> ${Math.floor(leg.durationMinutes / 60)}h ${leg.durationMinutes % 60}m (${leg.distanceKm} km)
          </div>
        `);

        group.addLayer(polyline);

        // Add intermediate waypoint marker
        if (leg.mode === 'transfer' || (leg.fromCoords[0] !== origin.lat && leg.fromCoords[1] !== origin.lon)) {
          const waypointMarker = L.marker(leg.fromCoords, {
            icon: createPin('#3b82f6', '•', true),
          }).bindPopup(`<b>Waypoint:</b> ${leg.fromName}`);
          group.addLayer(waypointMarker);
        }
      });
    }

    try {
      const bounds = group.getBounds();
      if (bounds.isValid()) {
        map.fitBounds(bounds, { padding: [40, 40], maxZoom: 12 });
      }
    } catch {
      // Bounds fallback
    }
  }, [origin, destination, selectedRoute, selectedLeg]);

  return (
    <div className="relative w-full h-full bg-slate-100 rounded-xl overflow-hidden border border-slate-200 shadow-inner">
      <div ref={mapContainerRef} className="w-full h-full z-0" />

      {/* Floating Mode Legend */}
      <div className="absolute bottom-3 right-3 z-[400] bg-white/95 backdrop-blur-md px-3 py-2 rounded-xl border border-slate-200/90 shadow-md text-xs font-semibold text-slate-700 flex flex-wrap gap-2.5 items-center">
        <div className="flex items-center gap-1.5">
          <span className="w-2.5 h-1 bg-indigo-600 rounded-full inline-block"></span>
          <span className="text-[11px]">Rail</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-2.5 h-1 bg-sky-600 border-t border-dashed border-sky-400 inline-block"></span>
          <span className="text-[11px]">Flight</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-2.5 h-1 bg-amber-600 rounded-full inline-block"></span>
          <span className="text-[11px]">Bus</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-2.5 h-1 bg-emerald-600 rounded-full inline-block"></span>
          <span className="text-[11px]">Drive</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-2.5 h-1 bg-green-700 border-t border-dashed border-green-500 inline-block"></span>
          <span className="text-[11px]">Trek</span>
        </div>
      </div>
    </div>
  );
};
