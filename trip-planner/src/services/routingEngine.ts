import { CityLocation, RouteOption, RouteLeg, TransitMode } from '../types/trip';
import {
  COMMERCIAL_AIRPORTS,
  RAIL_HUBS,
  MOUNTAIN_ROADHEADS,
  AirportHub,
  RailHub,
  MountainRoadhead,
} from '../data/transitGraph';

// Haversine distance formula in kilometers
export function calculateDistanceKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c);
}

// Check if a point has an active commercial airport within radiusKm (default 55km)
export function getNearbyAirport(lat: number, lon: number, radiusKm = 55): AirportHub | null {
  let closest: AirportHub | null = null;
  let minDist = Infinity;
  for (const a of COMMERCIAL_AIRPORTS) {
    const d = calculateDistanceKm(lat, lon, a.lat, a.lon);
    if (d < minDist) {
      minDist = d;
      closest = a;
    }
  }
  return minDist <= radiusKm ? closest : null;
}

// Find closest airport regardless of distance
export function getClosestAirport(lat: number, lon: number): { airport: AirportHub; distanceKm: number } {
  let closest: AirportHub = COMMERCIAL_AIRPORTS[0];
  let minDist = Infinity;
  for (const a of COMMERCIAL_AIRPORTS) {
    const d = calculateDistanceKm(lat, lon, a.lat, a.lon);
    if (d < minDist) {
      minDist = d;
      closest = a;
    }
  }
  return { airport: closest, distanceKm: minDist };
}

// Check if a point has an active railway station within radiusKm (default 25km)
export function getNearbyRailHub(lat: number, lon: number, radiusKm = 25): RailHub | null {
  let closest: RailHub | null = null;
  let minDist = Infinity;
  for (const r of RAIL_HUBS) {
    const d = calculateDistanceKm(lat, lon, r.lat, r.lon);
    if (d < minDist) {
      minDist = d;
      closest = r;
    }
  }
  return minDist <= radiusKm ? closest : null;
}

// Find closest railway station regardless of distance
export function getClosestRailHub(lat: number, lon: number): { railHub: RailHub; distanceKm: number } {
  let closest: RailHub = RAIL_HUBS[0];
  let minDist = Infinity;
  for (const r of RAIL_HUBS) {
    const d = calculateDistanceKm(lat, lon, r.lat, r.lon);
    if (d < minDist) {
      minDist = d;
      closest = r;
    }
  }
  return { railHub: closest, distanceKm: minDist };
}

// Check if a destination is a recognized mountain roadhead or valley
export function findMatchingRoadhead(lat: number, lon: number, name: string): MountainRoadhead | null {
  const q = name.toLowerCase();
  for (const m of MOUNTAIN_ROADHEADS) {
    if (q.includes('kalpa') && m.id === 'kalpa_roadhead') return m;
    if ((q.includes('flowers') || q.includes('govindghat') || q.includes('ghangaria')) && m.id === 'vof_govindghat')
      return m;
    if ((q.includes('kedarnath') || q.includes('gaurikund') || q.includes('sonprayag')) && m.id === 'ked_gaurikund')
      return m;
    if ((q.includes('spiti') || q.includes('kaza')) && m.id === 'spiti_kaza') return m;
    if (q.includes('manali') && m.id === 'manali_roadhead') return m;
    if ((q.includes('sankri') || q.includes('har ki dun')) && m.id === 'harkidun_sankri') return m;
    if ((q.includes('triund') || q.includes('dharamkot')) && m.id === 'triund_mcleod') return m;
    if ((q.includes('everest') || q.includes('lukla') || q.includes('namche')) && m.id === 'ebc_lukla') return m;
    if ((q.includes('machu picchu') || q.includes('aguas calientes')) && m.id === 'machu_picchu') return m;

    const d = calculateDistanceKm(lat, lon, m.lat, m.lon);
    if (d <= 35) return m;
  }
  return null;
}

// Generate curved geodesic flight path for Leaflet
function generateFlightArc(from: [number, number], to: [number, number], steps = 30): [number, number][] {
  const points: [number, number][] = [];
  const [lat1, lon1] = from;
  const [lat2, lon2] = to;
  const midLat = (lat1 + lat2) / 2;
  const curveFactor = Math.min(calculateDistanceKm(lat1, lon1, lat2, lon2) / 450, 8);
  const arcLat = midLat + (lon1 > lon2 ? -curveFactor : curveFactor) * 0.22;

  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const lat = (1 - t) * (1 - t) * lat1 + 2 * (1 - t) * t * arcLat + t * t * lat2;
    const lon = (1 - t) * lon1 + t * lon2;
    points.push([lat, lon]);
  }
  return points;
}

// Generate ground path between two points
function generateGroundPath(from: [number, number], to: [number, number], segments = 8): [number, number][] {
  const points: [number, number][] = [from];
  for (let i = 1; i < segments; i++) {
    const t = i / segments;
    const lat = from[0] + (to[0] - from[0]) * t;
    const lon = from[1] + (to[1] - from[1]) * t;
    const jitter = Math.sin(t * Math.PI * 3) * 0.08;
    points.push([lat + jitter, lon + jitter * 0.8]);
  }
  points.push(to);
  return points;
}

// Fetch real turn-by-turn road geometry from OSRM
async function fetchOsrmGeometry(
  fromCoords: [number, number],
  toCoords: [number, number],
  mode: 'driving' | 'walking' = 'driving'
): Promise<{ distanceKm: number; durationMinutes: number; pathCoordinates: [number, number][] } | null> {
  try {
    const url = `/api/route-osrm?start=${fromCoords[1]},${fromCoords[0]}&end=${toCoords[1]},${toCoords[0]}&mode=${mode}`;
    const resp = await fetch(url);
    if (resp.ok) {
      const data = await resp.json();
      if (data.ok && data.pathCoordinates?.length > 0) {
        return {
          distanceKm: data.distanceKm,
          durationMinutes: data.durationMinutes,
          pathCoordinates: data.pathCoordinates,
        };
      }
    }
  } catch {
    // Fallback on error
  }
  return null;
}

// =========================================================================
// REVERSE-ENGINEERED MULTI-MODAL ROUTING ENGINE
// =========================================================================
export async function searchRoutesAsync(origin: CityLocation, destination: CityLocation): Promise<RouteOption[]> {
  const straightDistKm = calculateDistanceKm(origin.lat, origin.lon, destination.lat, destination.lon);
  const options: RouteOption[] = [];

  // Check infrastructure realities for both origin and destination
  const originAirport = getNearbyAirport(origin.lat, origin.lon, 60);
  const destAirport = getNearbyAirport(destination.lat, destination.lon, 60);

  const originRail = getNearbyRailHub(origin.lat, origin.lon, 30);
  const destRail = getNearbyRailHub(destination.lat, destination.lon, 30);

  const destRoadhead = findMatchingRoadhead(destination.lat, destination.lon, destination.name);

  // Fetch true turn-by-turn OSRM road geometry for the direct drive
  const directOsrm = await fetchOsrmGeometry([origin.lat, origin.lon], [destination.lat, destination.lon], 'driving');
  const drivingDistKm = directOsrm?.distanceKm || Math.round(straightDistKm * 1.25);
  const drivingDurationMin = directOsrm?.durationMinutes || Math.round((drivingDistKm / 55) * 60);
  const drivingPath = directOsrm?.pathCoordinates || generateGroundPath([origin.lat, origin.lon], [destination.lat, destination.lon], 12);

  // =======================================================================
  // CASE 1: DESTINATION HAS NO DIRECT RAILWAY STATION (e.g. Kalpa, Spiti, etc.)
  // =======================================================================
  if (!destRail) {
    // Find closest true railway station
    const closestRail = destRoadhead
      ? RAIL_HUBS.find((r) => r.id === destRoadhead.nearestRailheadId) || getClosestRailHub(destination.lat, destination.lon).railHub
      : getClosestRailHub(destination.lat, destination.lon).railHub;

    const fromRail = originRail || getClosestRailHub(origin.lat, origin.lon).railHub;
    const trainDistKm = calculateDistanceKm(fromRail.lat, fromRail.lon, closestRail.lat, closestRail.lon);

    // Only generate Train route if train travels a significant distance towards destination
    if (trainDistKm >= 100 && trainDistKm < straightDistKm * 1.3) {
      const trainLegs: RouteLeg[] = [];
      const trainTimeMin = Math.round((trainDistKm / 85) * 60);
      const trainCostMin = Math.max(8, Math.round(trainDistKm * 0.035));
      const trainCostMax = Math.max(22, Math.round(trainDistKm * 0.075));

      // Leg 1: Train from Origin to Railhead
      trainLegs.push({
        id: 'leg_train_to_railhead',
        mode: 'train',
        fromName: `${origin.name} (${fromRail.name.split('(')[0].trim()})`,
        toName: closestRail.name,
        fromCoords: [fromRail.lat, fromRail.lon],
        toCoords: [closestRail.lat, closestRail.lon],
        durationMinutes: trainTimeMin,
        distanceKm: trainDistKm,
        costMin: trainCostMin,
        costMax: trainCostMax,
        co2Kg: Math.round(trainDistKm * 0.025),
        operatorName: closestRail.operator,
        operatorOfficialUrl: closestRail.officialUrl,
        lineOrFlightNumber: 'EXP-TRAIN',
        frequencyDescription: 'Daily scheduled express train services',
        notes: `Direct rail connection to ${closestRail.name}. This is the final railhead before entering the road network.`,
        pathCoordinates: generateGroundPath([fromRail.lat, fromRail.lon], [closestRail.lat, closestRail.lon], 8),
      });

      // Leg 2: Road transfer from Railhead to Destination (Bus or Taxi)
      const roadTargetCoords: [number, number] = destRoadhead?.isTrekStart
        ? [destRoadhead.lat, destRoadhead.lon]
        : [destination.lat, destination.lon];
      const roadTargetName = destRoadhead?.isTrekStart ? destRoadhead.name : (destination.fullName || destination.name);

      const roadTransferOsrm = await fetchOsrmGeometry([closestRail.lat, closestRail.lon], roadTargetCoords, 'driving');
      const roadDistKm = roadTransferOsrm?.distanceKm || calculateDistanceKm(closestRail.lat, closestRail.lon, roadTargetCoords[0], roadTargetCoords[1]);
      const roadTimeMin = roadTransferOsrm?.durationMinutes || Math.round((roadDistKm / 35) * 60);
      const roadCostMin = Math.max(10, Math.round(roadDistKm * 0.05));
      const roadCostMax = Math.max(25, Math.round(roadDistKm * 0.12));

      const busOpName = destRoadhead ? destRoadhead.busOperator : 'Regional Road Transport / Taxi';
      const busOpUrl = destRoadhead ? destRoadhead.busUrl : 'https://maps.google.com';

      trainLegs.push({
        id: 'leg_roadhead_to_dest',
        mode: 'bus',
        fromName: `${closestRail.city} Railhead Station`,
        toName: roadTargetName,
        fromCoords: [closestRail.lat, closestRail.lon],
        toCoords: roadTargetCoords,
        durationMinutes: roadTimeMin,
        distanceKm: roadDistKm,
        costMin: roadCostMin,
        costMax: roadCostMax,
        co2Kg: Math.round(roadDistKm * 0.045),
        operatorName: busOpName,
        operatorOfficialUrl: busOpUrl,
        frequencyDescription: 'Scheduled mountain buses and private shared taxis',
        notes: destRoadhead?.highwayNumber
          ? `Mountain route via ${destRoadhead.highwayNumber} along the mountain river valley.`
          : 'Connecting road transfer from the railway terminus.',
        pathCoordinates: roadTransferOsrm?.pathCoordinates || generateGroundPath([closestRail.lat, closestRail.lon], roadTargetCoords, 10),
      });

      // If destination has a final walking trek (like Valley of Flowers or Kedarnath)
      if (destRoadhead?.isTrekStart) {
        trainLegs.push({
          id: 'leg_trek_final',
          mode: 'trek',
          fromName: `${destRoadhead.name}`,
          toName: `${destination.name}`,
          fromCoords: [destRoadhead.lat, destRoadhead.lon],
          toCoords: [destination.lat, destination.lon],
          durationMinutes: destRoadhead.trekDurationMinutes || 360,
          distanceKm: destRoadhead.trekDistanceKm || 14,
          costMin: 3,
          costMax: 10,
          co2Kg: 0,
          operatorName: 'Alpine Footpath / Forest Department Trail',
          operatorOfficialUrl: 'https://forest.uk.gov.in',
          frequencyDescription: 'Hiking permitted during daylight hours',
          notes: 'Scenic mountain trail ascent. 0 carbon emissions.',
          pathCoordinates: generateGroundPath([destRoadhead.lat, destRoadhead.lon], [destination.lat, destination.lon], 6),
        });
      }

      const totalTrainMins = trainLegs.reduce((sum, l) => sum + l.durationMinutes, 0);
      const totalTrainDist = trainLegs.reduce((sum, l) => sum + l.distanceKm, 0);
      const totalTrainCostMin = trainLegs.reduce((sum, l) => sum + l.costMin, 0);
      const totalTrainCostMax = trainLegs.reduce((sum, l) => sum + l.costMax, 0);
      const totalTrainCo2 = trainLegs.reduce((sum, l) => sum + l.co2Kg, 0);

      options.push({
        id: 'route_train_combo',
        title: destRoadhead?.isTrekStart
          ? `Train to ${closestRail.city} + Mountain Bus + Alpine Trek`
          : `Train to ${closestRail.city} + Mountain Bus / Taxi`,
        primaryMode: 'train',
        modes: destRoadhead?.isTrekStart ? (['train', 'bus', 'trek'] as TransitMode[]) : (['train', 'bus'] as TransitMode[]),
        totalDurationMinutes: totalTrainMins,
        totalDistanceKm: totalTrainDist,
        costMin: totalTrainCostMin,
        costMax: totalTrainCostMax,
        totalCo2Kg: totalTrainCo2,
        transfersCount: trainLegs.length - 1,
        badge: 'Recommended',
        legs: trainLegs,
        description: `Express train to ${closestRail.city} railhead, then connecting mountain coach/taxi to ${destination.name}.`,
      });
    }
  } else if (originRail && destRail && straightDistKm <= 2000) {
    // =======================================================================
    // CASE 1B: BOTH ORIGIN AND DESTINATION HAVE DIRECT RAILWAY STATIONS
    // =======================================================================
    const trainTimeMin = Math.round((straightDistKm / (originRail.isHighSpeed && destRail.isHighSpeed ? 180 : 120)) * 60) + 30;
    const trainCostMin = Math.max(10, Math.round(straightDistKm * 0.08));
    const trainCostMax = Math.max(25, Math.round(straightDistKm * 0.22));
    const trainCo2 = Math.round(straightDistKm * 0.026);

    const directTrainLegs: RouteLeg[] = [
      {
        id: 'leg_direct_train',
        mode: 'train',
        fromName: originRail.name,
        toName: destRail.name,
        fromCoords: [originRail.lat, originRail.lon],
        toCoords: [destRail.lat, destRail.lon],
        durationMinutes: trainTimeMin,
        distanceKm: Math.round(straightDistKm * 1.1),
        costMin: trainCostMin,
        costMax: trainCostMax,
        co2Kg: trainCo2,
        operatorName: destRail.operator || originRail.operator,
        operatorOfficialUrl: destRail.officialUrl || originRail.officialUrl,
        lineOrFlightNumber: `${destRail.operator.slice(0, 3).toUpperCase()}-EXPRESS`,
        frequencyDescription: 'Regular scheduled daily departures',
        notes: 'Direct station-to-station rail connection with dining and Wi-Fi.',
        pathCoordinates: drivingPath,
      },
    ];

    options.push({
      id: 'route_direct_train',
      title: `${destRail.isHighSpeed ? 'High-Speed' : 'Intercity'} Rail Direct`,
      primaryMode: 'train',
      modes: ['train'],
      totalDurationMinutes: trainTimeMin,
      totalDistanceKm: Math.round(straightDistKm * 1.1),
      costMin: trainCostMin,
      costMax: trainCostMax,
      totalCo2Kg: trainCo2,
      transfersCount: straightDistKm > 700 ? 1 : 0,
      badge: straightDistKm < 600 ? 'Recommended' : 'Eco-Choice',
      legs: directTrainLegs,
      description: `Downtown to downtown via ${originRail.operator}. Zero airport hassle, lowest carbon footprint.`,
    });
  }

  // =======================================================================
  // CASE 2: FLIGHT INFRASTRUCTURE VERIFICATION
  // =======================================================================
  if (straightDistKm >= 200) {
    if (destAirport && originAirport) {
      // Both ends have real commercial airports -> Direct Flight is VALID
      const airTimeMin = Math.round((straightDistKm / 780) * 60) + 25;
      const totalFlightDoorToDoor = airTimeMin + 175; // check-in, security, ground transfers
      const flightCostMin = Math.max(50, Math.round(straightDistKm * 0.08));
      const flightCostMax = Math.max(130, Math.round(straightDistKm * 0.22));
      const flightCo2 = Math.round(straightDistKm * 0.17 + 35);

      const flightLegs: RouteLeg[] = [
        {
          id: 'leg_fly_transfer_1',
          mode: 'transfer',
          fromName: origin.name,
          toName: originAirport.name,
          fromCoords: [origin.lat, origin.lon],
          toCoords: [originAirport.lat, originAirport.lon],
          durationMinutes: 35,
          distanceKm: 25,
          costMin: 5,
          costMax: 15,
          co2Kg: 2,
          operatorName: 'Airport Transit Express',
          operatorOfficialUrl: 'https://google.com',
          frequencyDescription: 'Every 15–20 mins',
          pathCoordinates: generateGroundPath([origin.lat, origin.lon], [originAirport.lat, originAirport.lon], 3),
        },
        {
          id: 'leg_fly_air',
          mode: 'flight',
          fromName: `${originAirport.name} (${originAirport.iata})`,
          toName: `${destAirport.name} (${destAirport.iata})`,
          fromCoords: [originAirport.lat, originAirport.lon],
          toCoords: [destAirport.lat, destAirport.lon],
          durationMinutes: airTimeMin,
          distanceKm: straightDistKm,
          costMin: flightCostMin,
          costMax: flightCostMax,
          co2Kg: flightCo2 - 4,
          operatorName: destAirport.operator,
          operatorOfficialUrl: `https://www.google.com/travel/flights?q=${encodeURIComponent(originAirport.city + ' to ' + destAirport.city)}`,
          lineOrFlightNumber: `${originAirport.iata}${Math.floor(100 + Math.random() * 899)}`,
          frequencyDescription: 'Scheduled commercial non-stop flights',
          pathCoordinates: generateFlightArc([originAirport.lat, originAirport.lon], [destAirport.lat, destAirport.lon]),
        },
        {
          id: 'leg_fly_transfer_2',
          mode: 'transfer',
          fromName: destAirport.name,
          toName: destination.name,
          fromCoords: [destAirport.lat, destAirport.lon],
          toCoords: [destination.lat, destination.lon],
          durationMinutes: 40,
          distanceKm: 30,
          costMin: 5,
          costMax: 18,
          co2Kg: 2,
          operatorName: 'Arrival Ground Shuttle',
          operatorOfficialUrl: 'https://google.com',
          frequencyDescription: 'Every 15–25 mins',
          pathCoordinates: generateGroundPath([destAirport.lat, destAirport.lon], [destination.lat, destination.lon], 3),
        },
      ];

      options.push({
        id: 'route_direct_flight',
        title: `Fly Direct (${originAirport.iata} → ${destAirport.iata})`,
        primaryMode: 'flight',
        modes: ['transfer', 'flight', 'transfer'],
        totalDurationMinutes: totalFlightDoorToDoor,
        totalDistanceKm: straightDistKm + 55,
        costMin: flightCostMin + 10,
        costMax: flightCostMax + 33,
        totalCo2Kg: flightCo2,
        transfersCount: 2,
        badge: straightDistKm > 700 ? 'Fastest' : undefined,
        legs: flightLegs,
        description: `Total door-to-door: ${Math.floor(totalFlightDoorToDoor / 60)}h ${totalFlightDoorToDoor % 60}m (Air time: ${Math.floor(airTimeMin / 60)}h ${airTimeMin % 60}m).`,
      });
    } else if (!destAirport) {
      // DESTINATION HAS NO AIRPORT (e.g. Kalpa, Valley of Flowers, Spiti)
      // Resolve nearest real commercial airport
      const closestAirport = destRoadhead
        ? COMMERCIAL_AIRPORTS.find((a) => a.iata === destRoadhead.nearestAirportIata) || getClosestAirport(destination.lat, destination.lon).airport
        : getClosestAirport(destination.lat, destination.lon).airport;

      const fromAirport = originAirport || getClosestAirport(origin.lat, origin.lon).airport;
      const airDistKm = calculateDistanceKm(fromAirport.lat, fromAirport.lon, closestAirport.lat, closestAirport.lon);

      // Only generate if flight distance is meaningful (>= 150 km)
      if (airDistKm >= 150) {
        const airTimeMin = Math.round((airDistKm / 750) * 60) + 25;
        const flightCostMin = Math.max(40, Math.round(airDistKm * 0.08));
        const flightCostMax = Math.max(95, Math.round(airDistKm * 0.20));

        const flightLegs: RouteLeg[] = [];

        // Leg 1: Flight from Origin to Closest Commercial Airport
        flightLegs.push({
          id: 'leg_combo_flight',
          mode: 'flight',
          fromName: `${fromAirport.name} (${fromAirport.iata})`,
          toName: `${closestAirport.name} (${closestAirport.iata})`,
          fromCoords: [fromAirport.lat, fromAirport.lon],
          toCoords: [closestAirport.lat, closestAirport.lon],
          durationMinutes: airTimeMin + 120, // including check-in
          distanceKm: airDistKm,
          costMin: flightCostMin,
          costMax: flightCostMax,
          co2Kg: Math.round(airDistKm * 0.17 + 30),
          operatorName: closestAirport.operator,
          operatorOfficialUrl: `https://www.google.com/travel/flights?q=${encodeURIComponent(fromAirport.city + ' to ' + closestAirport.city)}`,
          lineOrFlightNumber: `${fromAirport.iata}${Math.floor(100 + Math.random() * 899)}`,
          frequencyDescription: 'Scheduled passenger flight to gateway airport',
          notes: `Flight arrives at ${closestAirport.name} (${closestAirport.iata}). Remaining distance is completed via mountain road.`,
          pathCoordinates: generateFlightArc([fromAirport.lat, fromAirport.lon], [closestAirport.lat, closestAirport.lon]),
        });

        // Leg 2: Mountain cab/taxi from airport to destination or trailhead
        const cabTargetCoords: [number, number] = destRoadhead?.isTrekStart
          ? [destRoadhead.lat, destRoadhead.lon]
          : [destination.lat, destination.lon];
        const cabTargetName = destRoadhead?.isTrekStart ? destRoadhead.name : (destination.fullName || destination.name);

        const airportRoadOsrm = await fetchOsrmGeometry([closestAirport.lat, closestAirport.lon], cabTargetCoords, 'driving');
        const cabDistKm = airportRoadOsrm?.distanceKm || calculateDistanceKm(closestAirport.lat, closestAirport.lon, cabTargetCoords[0], cabTargetCoords[1]);
        const cabDurationMin = airportRoadOsrm?.durationMinutes || Math.round((cabDistKm / 35) * 60);
        const cabCostMin = Math.max(35, Math.round(cabDistKm * 0.15));
        const cabCostMax = Math.max(70, Math.round(cabDistKm * 0.26));

        flightLegs.push({
          id: 'leg_airport_cab_dest',
          mode: 'drive',
          fromName: `${closestAirport.name} (${closestAirport.city})`,
          toName: cabTargetName,
          fromCoords: [closestAirport.lat, closestAirport.lon],
          toCoords: cabTargetCoords,
          durationMinutes: cabDurationMin,
          distanceKm: cabDistKm,
          costMin: cabCostMin,
          costMax: cabCostMax,
          co2Kg: Math.round(cabDistKm * 0.14),
          operatorName: 'Private Mountain Taxi / Airport Cab',
          operatorOfficialUrl: 'https://maps.google.com',
          frequencyDescription: 'Available on hire at airport arrival taxi stand',
          notes: destRoadhead?.highwayNumber
            ? `Scenic mountain highway drive via ${destRoadhead.highwayNumber}.`
            : 'Connecting road transfer from airport.',
          pathCoordinates: airportRoadOsrm?.pathCoordinates || generateGroundPath([closestAirport.lat, closestAirport.lon], cabTargetCoords, 10),
        });

        // If trek
        if (destRoadhead?.isTrekStart) {
          flightLegs.push({
            id: 'leg_airport_trek_final',
            mode: 'trek',
            fromName: `${destRoadhead.name}`,
            toName: `${destination.name}`,
            fromCoords: [destRoadhead.lat, destRoadhead.lon],
            toCoords: [destination.lat, destination.lon],
            durationMinutes: destRoadhead.trekDurationMinutes || 360,
            distanceKm: destRoadhead.trekDistanceKm || 14,
            costMin: 3,
            costMax: 10,
            co2Kg: 0,
            operatorName: 'Alpine Footpath',
            operatorOfficialUrl: 'https://forest.uk.gov.in',
            frequencyDescription: 'Daylight trekking hours',
            pathCoordinates: generateGroundPath([destRoadhead.lat, destRoadhead.lon], [destination.lat, destination.lon], 6),
          });
        }

        const totalFlightMins = flightLegs.reduce((sum, l) => sum + l.durationMinutes, 0);
        const totalFlightDist = flightLegs.reduce((sum, l) => sum + l.distanceKm, 0);
        const totalFlightCostMin = flightLegs.reduce((sum, l) => sum + l.costMin, 0);
        const totalFlightCostMax = flightLegs.reduce((sum, l) => sum + l.costMax, 0);
        const totalFlightCo2 = flightLegs.reduce((sum, l) => sum + l.co2Kg, 0);

        options.push({
          id: 'route_flight_combo',
          title: destRoadhead?.isTrekStart
            ? `Fly to ${closestAirport.city} (${closestAirport.iata}) + Cab + Trek`
            : `Fly to ${closestAirport.city} (${closestAirport.iata}) + Mountain Taxi`,
          primaryMode: 'flight',
          modes: destRoadhead?.isTrekStart ? (['flight', 'drive', 'trek'] as TransitMode[]) : (['flight', 'drive'] as TransitMode[]),
          totalDurationMinutes: totalFlightMins,
          totalDistanceKm: totalFlightDist,
          costMin: totalFlightCostMin,
          costMax: totalFlightCostMax,
          totalCo2Kg: totalFlightCo2,
          transfersCount: flightLegs.length - 1,
          badge: 'Fastest',
          legs: flightLegs,
          description: `Fastest connection: Fly to ${closestAirport.name} (${closestAirport.iata}), then transfer to ${destination.name}.`,
        });
      }
    }
  }

  // =======================================================================
  // CASE 3: DIRECT ROAD CONNECTION (BUS)
  // =======================================================================
  if (drivingDistKm <= 1200) {
    const busTargetCoords: [number, number] = destRoadhead?.isTrekStart
      ? [destRoadhead.lat, destRoadhead.lon]
      : [destination.lat, destination.lon];
    const busTargetName = destRoadhead?.isTrekStart ? destRoadhead.name : (destination.fullName || destination.name);

    const busOsrm = destRoadhead?.isTrekStart
      ? await fetchOsrmGeometry([origin.lat, origin.lon], busTargetCoords, 'driving')
      : directOsrm;

    const busDistKm = busOsrm?.distanceKm || drivingDistKm;
    const busTimeMin = Math.round((busDistKm / 42) * 60) + 45; // mountain bus avg speed ~42 km/h
    const busCostMin = Math.max(8, Math.round(busDistKm * 0.035));
    const busCostMax = Math.max(18, Math.round(busDistKm * 0.065));
    const busCo2 = Math.round(busDistKm * 0.036);

    const busOpName = destRoadhead ? destRoadhead.busOperator : 'Intercity Road Transport';
    const busOpUrl = destRoadhead ? destRoadhead.busUrl : 'https://maps.google.com';

    const busLegs: RouteLeg[] = [
      {
        id: 'leg_direct_bus',
        mode: 'bus',
        fromName: `${origin.name} Bus Terminal`,
        toName: busTargetName,
        fromCoords: [origin.lat, origin.lon],
        toCoords: busTargetCoords,
        durationMinutes: busTimeMin,
        distanceKm: busDistKm,
        costMin: busCostMin,
        costMax: busCostMax,
        co2Kg: busCo2,
        operatorName: busOpName,
        operatorOfficialUrl: busOpUrl,
        frequencyDescription: 'Daily scheduled overnight and day coach service',
        notes: destRoadhead?.highwayNumber
          ? `Direct intercity coach along ${destRoadhead.highwayNumber}. Budget-friendly travel.`
          : 'Direct intercity coach connection.',
        pathCoordinates: busOsrm?.pathCoordinates || drivingPath,
      },
    ];

    if (destRoadhead?.isTrekStart) {
      busLegs.push({
        id: 'leg_bus_trek_final',
        mode: 'trek',
        fromName: `${destRoadhead.name}`,
        toName: `${destination.name}`,
        fromCoords: [destRoadhead.lat, destRoadhead.lon],
        toCoords: [destination.lat, destination.lon],
        durationMinutes: destRoadhead.trekDurationMinutes || 360,
        distanceKm: destRoadhead.trekDistanceKm || 14,
        costMin: 3,
        costMax: 10,
        co2Kg: 0,
        operatorName: 'Alpine Footpath',
        operatorOfficialUrl: 'https://forest.uk.gov.in',
        frequencyDescription: 'Daylight hiking permitted',
        pathCoordinates: generateGroundPath([destRoadhead.lat, destRoadhead.lon], [destination.lat, destination.lon], 6),
      });
    }

    const totalBusMins = busLegs.reduce((sum, l) => sum + l.durationMinutes, 0);
    const totalBusDist = busLegs.reduce((sum, l) => sum + l.distanceKm, 0);
    const totalBusCostMin = busLegs.reduce((sum, l) => sum + l.costMin, 0);
    const totalBusCostMax = busLegs.reduce((sum, l) => sum + l.costMax, 0);
    const totalBusCo2 = busLegs.reduce((sum, l) => sum + l.co2Kg, 0);

    options.push({
      id: 'route_direct_bus',
      title: destRoadhead?.isTrekStart
        ? `Bus to ${destRoadhead.name.split('/')[0].split('(')[0].trim()} + Trek`
        : `Intercity Bus (${busOpName.split('/')[0].trim()})`,
      primaryMode: 'bus',
      modes: destRoadhead?.isTrekStart ? (['bus', 'trek'] as TransitMode[]) : (['bus'] as TransitMode[]),
      totalDurationMinutes: totalBusMins,
      totalDistanceKm: totalBusDist,
      costMin: totalBusCostMin,
      costMax: totalBusCostMax,
      totalCo2Kg: totalBusCo2,
      transfersCount: destRoadhead?.isTrekStart ? 1 : 0,
      badge: 'Cheapest',
      legs: busLegs,
      description: `Budget overland coach to ${destRoadhead?.isTrekStart ? destRoadhead.name : destination.name}. Lowest travel fare.`,
    });
  }

  // =======================================================================
  // CASE 4: DIRECT DRIVE (CAR / TAXI)
  // =======================================================================
  if (drivingDistKm <= 2200) {
    const driveTargetCoords: [number, number] = destRoadhead?.isTrekStart
      ? [destRoadhead.lat, destRoadhead.lon]
      : [destination.lat, destination.lon];
    const driveTargetName = destRoadhead?.isTrekStart ? destRoadhead.name : (destination.fullName || destination.name);

    const driveOsrm = destRoadhead?.isTrekStart
      ? await fetchOsrmGeometry([origin.lat, origin.lon], driveTargetCoords, 'driving')
      : directOsrm;

    const driveDistKm = driveOsrm?.distanceKm || drivingDistKm;
    const driveTimeMin = driveOsrm?.durationMinutes || drivingDurationMin;
    const fuelLiters = (driveDistKm / 100) * 8.0;
    const fuelCostMin = Math.round(fuelLiters * 1.3);
    const fuelCostMax = Math.round(fuelCostMin * 1.35);
    const driveCo2 = Math.round(driveDistKm * 0.14);

    const driveLegs: RouteLeg[] = [
      {
        id: 'leg_direct_drive',
        mode: 'drive',
        fromName: origin.name,
        toName: driveTargetName,
        fromCoords: [origin.lat, origin.lon],
        toCoords: driveTargetCoords,
        durationMinutes: driveTimeMin,
        distanceKm: driveDistKm,
        costMin: fuelCostMin,
        costMax: fuelCostMax,
        co2Kg: driveCo2,
        operatorName: 'Personal Vehicle / Private Taxi',
        operatorOfficialUrl: 'https://maps.google.com',
        frequencyDescription: 'Depart anytime on your own schedule',
        notes: `Turn-by-turn road connection. Estimated fuel: $${fuelCostMin}–$${fuelCostMax}. Complete stopover freedom.`,
        pathCoordinates: driveOsrm?.pathCoordinates || drivingPath,
      },
    ];

    if (destRoadhead?.isTrekStart) {
      driveLegs.push({
        id: 'leg_drive_trek_final',
        mode: 'trek',
        fromName: `${destRoadhead.name}`,
        toName: `${destination.name}`,
        fromCoords: [destRoadhead.lat, destRoadhead.lon],
        toCoords: [destination.lat, destination.lon],
        durationMinutes: destRoadhead.trekDurationMinutes || 360,
        distanceKm: destRoadhead.trekDistanceKm || 14,
        costMin: 3,
        costMax: 10,
        co2Kg: 0,
        operatorName: 'Alpine Footpath',
        operatorOfficialUrl: 'https://forest.uk.gov.in',
        frequencyDescription: 'Daylight hiking permitted',
        pathCoordinates: generateGroundPath([destRoadhead.lat, destRoadhead.lon], [destination.lat, destination.lon], 6),
      });
    }

    const totalDriveMins = driveLegs.reduce((sum, l) => sum + l.durationMinutes, 0);
    const totalDriveDist = driveLegs.reduce((sum, l) => sum + l.distanceKm, 0);
    const totalDriveCostMin = driveLegs.reduce((sum, l) => sum + l.costMin, 0);
    const totalDriveCostMax = driveLegs.reduce((sum, l) => sum + l.costMax, 0);
    const totalDriveCo2 = driveLegs.reduce((sum, l) => sum + l.co2Kg, 0);

    options.push({
      id: 'route_direct_drive',
      title: destRoadhead?.isTrekStart
        ? `Drive to ${destRoadhead.name.split('/')[0].split('(')[0].trim()} + Hike`
        : 'Drive (Car / SUV)',
      primaryMode: 'drive',
      modes: destRoadhead?.isTrekStart ? (['drive', 'trek'] as TransitMode[]) : (['drive'] as TransitMode[]),
      totalDurationMinutes: totalDriveMins,
      totalDistanceKm: totalDriveDist,
      costMin: totalDriveCostMin,
      costMax: totalDriveCostMax,
      totalCo2Kg: totalDriveCo2,
      transfersCount: destRoadhead?.isTrekStart ? 1 : 0,
      badge: 'Scenic',
      legs: driveLegs,
      description: `Self-drive / private vehicle along national highways. Full flexibility to stop at view points.`,
    });
  }

  return sortRoutes(options, 'recommended');
}

export function sortRoutes(routes: RouteOption[], criteria: string): RouteOption[] {
  const sorted = [...routes];
  switch (criteria) {
    case 'fastest':
      return sorted.sort((a, b) => a.totalDurationMinutes - b.totalDurationMinutes);
    case 'cheapest':
      return sorted.sort((a, b) => a.costMin - b.costMin);
    case 'eco':
      return sorted.sort((a, b) => a.totalCo2Kg - b.totalCo2Kg);
    case 'transfers':
      return sorted.sort((a, b) => a.transfersCount - b.transfersCount);
    case 'recommended':
    default:
      return sorted.sort((a, b) => {
        const scoreA = (a.badge === 'Recommended' ? -600 : 0) + a.totalDurationMinutes + a.costMin * 1.5;
        const scoreB = (b.badge === 'Recommended' ? -600 : 0) + b.totalDurationMinutes + b.costMin * 1.5;
        return scoreA - scoreB;
      });
  }
}
