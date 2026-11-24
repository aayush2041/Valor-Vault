import type { IncomingMessage, ServerResponse } from 'http';
import { parse as parseUrl } from 'url';

interface PlaceResult {
  id: string;
  name: string;
  subtitle: string;
  fullName: string;
  lat: number;
  lon: number;
  category: 'nature' | 'mountain' | 'city' | 'transit' | 'landmark' | 'general';
  isTrekOrPark: boolean;
  country: string;
  state?: string;
}

// In-memory cache for search queries
const searchCache = new Map<string, PlaceResult[]>();
const osrmCache = new Map<string, any>();

export function setupApiMiddlewares(middlewares: any) {
  middlewares.use(async (req: IncomingMessage, res: ServerResponse, next: () => void) => {
    const parsed = parseUrl(req.url || '', true);
    const pathname = parsed.pathname;

    // Enable CORS for all API endpoints
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

    if (req.method === 'OPTIONS') {
      res.statusCode = 204;
      res.end();
      return;
    }

    // 1. Places Autocomplete & Search API
    if (pathname === '/api/places') {
      const q = ((parsed.query.q as string) || '').trim();
      if (!q || q.length < 2) {
        res.setHeader('Content-Type', 'application/json');
        res.end(JSON.stringify({ results: [] }));
        return;
      }

      const cacheKey = q.toLowerCase();
      if (searchCache.has(cacheKey)) {
        res.setHeader('Content-Type', 'application/json');
        res.end(JSON.stringify({ results: searchCache.get(cacheKey) }));
        return;
      }

      try {
        // Query Photon (Komoot / OpenStreetMap)
        const photonUrl = `https://photon.komoot.io/api/?q=${encodeURIComponent(q)}&limit=10`;
        const photonResp = await fetch(photonUrl, {
          headers: {
            'User-Agent': 'OmniWayTripPlanner/2.0',
            Accept: 'application/json',
          },
        });

        const results: PlaceResult[] = [];

        if (photonResp.ok) {
          const photonData: any = await photonResp.json();
          const features = photonData.features || [];

          for (const f of features) {
            const props = f.properties || {};
            const coords = f.geometry?.coordinates;
            if (!coords || coords.length < 2) continue;

            const lon = coords[0];
            const lat = coords[1];
            const name = props.name || props.street || q;
            const country = props.country || '';
            const state = props.state || props.county || '';
            const city = props.city || props.district || '';

            const subParts = [city, state, country].filter(Boolean);
            const subtitle = subParts.join(', ');
            const fullName = `${name}${subtitle ? ', ' + subtitle : ''}`;

            const osmValue = (props.osm_value || '').toLowerCase();
            const osmKey = (props.osm_key || '').toLowerCase();

            const isTrekOrPark =
              osmValue.includes('park') ||
              osmValue.includes('reserve') ||
              osmValue.includes('peak') ||
              osmValue.includes('mountain') ||
              osmValue.includes('trail') ||
              osmValue.includes('camp') ||
              osmValue.includes('glacier') ||
              osmKey.includes('natural') ||
              name.toLowerCase().includes('valley of flowers') ||
              name.toLowerCase().includes('trek') ||
              name.toLowerCase().includes('base camp') ||
              name.toLowerCase().includes('national park');

            let category: PlaceResult['category'] = 'general';
            if (isTrekOrPark) {
              category = osmValue.includes('peak') || osmValue.includes('mountain') ? 'mountain' : 'nature';
            } else if (props.type === 'city' || props.type === 'town' || props.type === 'administrative') {
              category = 'city';
            } else if (osmValue.includes('station') || osmValue.includes('aerodrome') || osmValue.includes('airport')) {
              category = 'transit';
            } else if (osmKey === 'tourism' || osmKey === 'historic') {
              category = 'landmark';
            }

            results.push({
              id: `${props.osm_type || 'N'}_${props.osm_id || Math.random()}`,
              name,
              subtitle,
              fullName,
              lat,
              lon,
              category,
              isTrekOrPark,
              country,
              state,
            });
          }
        }

        // If Photon didn't return results, fallback to Nominatim
        if (results.length === 0) {
          const nomUrl = `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(q)}&format=json&limit=8&addressdetails=1`;
          const nomResp = await fetch(nomUrl, {
            headers: {
              'User-Agent': 'OmniWayTripPlanner/2.0 (contact: aayush@example.com)',
              Accept: 'application/json',
            },
          });

          if (nomResp.ok) {
            const nomData: any = await nomResp.json();
            for (const item of nomData) {
              const lat = parseFloat(item.lat);
              const lon = parseFloat(item.lon);
              const name = item.name || item.display_name.split(',')[0];
              const addr = item.address || {};
              const country = addr.country || '';
              const state = addr.state || addr.county || '';
              const city = addr.city || addr.town || addr.village || '';

              const subtitle = [city, state, country].filter(Boolean).join(', ');
              const isTrekOrPark =
                item.type?.includes('park') ||
                item.class === 'natural' ||
                item.display_name.toLowerCase().includes('valley of flowers') ||
                item.display_name.toLowerCase().includes('national park');

              results.push({
                id: `nom_${item.place_id || Math.random()}`,
                name,
                subtitle,
                fullName: item.display_name,
                lat,
                lon,
                category: isTrekOrPark ? 'nature' : 'general',
                isTrekOrPark,
                country,
                state,
              });
            }
          }
        }

        searchCache.set(cacheKey, results);
        res.setHeader('Content-Type', 'application/json');
        res.end(JSON.stringify({ results }));
        return;
      } catch (err: any) {
        console.error('Error fetching places:', err);
        res.statusCode = 500;
        res.setHeader('Content-Type', 'application/json');
        res.end(JSON.stringify({ error: err.message, results: [] }));
        return;
      }
    }

    // 2. OSRM Real Turn-by-Turn Road/Trail Routing API
    if (pathname === '/api/route-osrm') {
      const start = parsed.query.start as string; // "lon,lat"
      const end = parsed.query.end as string; // "lon,lat"
      const mode = (parsed.query.mode as string) || 'driving'; // driving or walking

      if (!start || !end) {
        res.statusCode = 400;
        res.setHeader('Content-Type', 'application/json');
        res.end(JSON.stringify({ error: 'Missing start or end coordinates' }));
        return;
      }

      const cacheKey = `${mode}_${start}_${end}`;
      if (osrmCache.has(cacheKey)) {
        res.setHeader('Content-Type', 'application/json');
        res.end(JSON.stringify(osrmCache.get(cacheKey)));
        return;
      }

      try {
        const osrmUrl = `https://router.project-osrm.org/route/v1/${mode}/${start};${end}?overview=full&geometries=geojson`;
        const resp = await fetch(osrmUrl, {
          headers: {
            'User-Agent': 'OmniWayTripPlanner/2.0',
            Accept: 'application/json',
          },
        });

        if (resp.ok) {
          const data: any = await resp.json();
          if (data.code === 'Ok' && data.routes && data.routes.length > 0) {
            const r = data.routes[0];
            const distanceKm = Math.round(r.distance / 1000);
            const durationMinutes = Math.round(r.duration / 60);
            // Convert OSRM GeoJSON [lon, lat] to Leaflet [lat, lon]
            const rawCoords: [number, number][] = r.geometry?.coordinates || [];
            // Subsample if too large (e.g. max 500 points) to keep frontend snappy
            const step = Math.max(1, Math.floor(rawCoords.length / 400));
            const pathCoordinates: [number, number][] = [];
            for (let i = 0; i < rawCoords.length; i += step) {
              pathCoordinates.push([rawCoords[i][1], rawCoords[i][0]]);
            }
            if (rawCoords.length > 0) {
              const last = rawCoords[rawCoords.length - 1];
              pathCoordinates.push([last[1], last[0]]);
            }

            const result = {
              ok: true,
              distanceKm,
              durationMinutes,
              pathCoordinates,
            };

            osrmCache.set(cacheKey, result);
            res.setHeader('Content-Type', 'application/json');
            res.end(JSON.stringify(result));
            return;
          }
        }

        res.setHeader('Content-Type', 'application/json');
        res.end(JSON.stringify({ ok: false, error: 'No route found' }));
        return;
      } catch (err: any) {
        console.error('Error fetching OSRM route:', err);
        res.statusCode = 500;
        res.setHeader('Content-Type', 'application/json');
        res.end(JSON.stringify({ ok: false, error: err.message }));
        return;
      }
    }

    next();
  });
}
