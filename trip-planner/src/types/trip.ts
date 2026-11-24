export interface CityLocation {
  id: string;
  name: string;
  country: string;
  region?: string;
  lat: number;
  lon: number;
  subtitle?: string;
  fullName?: string;
  category?: 'nature' | 'mountain' | 'city' | 'transit' | 'landmark' | 'general';
  isTrekOrPark?: boolean;
  iata?: string;
  airportName?: string;
  railHub?: string;
  isCoastal?: boolean;
}

export type TransitMode = 'train' | 'flight' | 'bus' | 'drive' | 'ferry' | 'trek' | 'transfer';

export interface RouteLeg {
  id: string;
  mode: TransitMode;
  fromName: string;
  toName: string;
  fromCoords: [number, number];
  toCoords: [number, number];
  durationMinutes: number;
  distanceKm: number;
  costMin: number;
  costMax: number;
  co2Kg: number;
  operatorName: string;
  operatorOfficialUrl: string;
  lineOrFlightNumber?: string;
  frequencyDescription: string;
  intermediateStopsCount?: number;
  notes?: string;
  pathCoordinates?: [number, number][];
}

export interface RouteOption {
  id: string;
  title: string;
  primaryMode: TransitMode;
  modes: TransitMode[];
  totalDurationMinutes: number;
  totalDistanceKm: number;
  costMin: number;
  costMax: number;
  totalCo2Kg: number;
  transfersCount: number;
  badge?: 'Fastest' | 'Cheapest' | 'Eco-Choice' | 'Recommended' | 'Scenic' | 'Adventure';
  legs: RouteLeg[];
  description: string;
}

export interface ItineraryItem {
  id: string;
  tripId: string;
  dayNumber: number;
  route: RouteOption;
  origin: CityLocation;
  destination: CityLocation;
  date: string;
  notes: string;
}

export type SortFilterOption = 'recommended' | 'fastest' | 'cheapest' | 'eco' | 'transfers';
