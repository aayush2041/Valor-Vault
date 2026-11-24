import React, { useState, useRef, useEffect } from 'react';
import {
  MapPin,
  ArrowLeftRight,
  Search,
  Calendar,
  Compass,
  TreePine,
  Mountain,
  Building2,
  Train,
  Landmark,
  Loader2,
  Bookmark,
  Sparkles,
} from 'lucide-react';
import { CityLocation } from '../types/trip';

interface SearchHeaderProps {
  origin: CityLocation;
  destination: CityLocation;
  onSearch: (origin: CityLocation, destination: CityLocation) => void;
  isLoading?: boolean;
  savedCount?: number;
  onOpenItinerary?: () => void;
}

export const SearchHeader: React.FC<SearchHeaderProps> = ({
  origin,
  destination,
  onSearch,
  isLoading = false,
  savedCount = 0,
  onOpenItinerary,
}) => {
  const [originQuery, setOriginQuery] = useState(origin.fullName || origin.name);
  const [destQuery, setDestQuery] = useState(destination.fullName || destination.name);

  const [originSuggestions, setOriginSuggestions] = useState<CityLocation[]>([]);
  const [destSuggestions, setDestSuggestions] = useState<CityLocation[]>([]);

  const [isSearchingOrigin, setIsSearchingOrigin] = useState(false);
  const [isSearchingDest, setIsSearchingDest] = useState(false);

  const [showOriginDropdown, setShowOriginDropdown] = useState(false);
  const [showDestDropdown, setShowDestDropdown] = useState(false);

  const [selectedOrigin, setSelectedOrigin] = useState<CityLocation>(origin);
  const [selectedDest, setSelectedDest] = useState<CityLocation>(destination);
  const [travelDate, setTravelDate] = useState(new Date().toISOString().split('T')[0]);

  const originRef = useRef<HTMLDivElement>(null);
  const destRef = useRef<HTMLDivElement>(null);

  // Close dropdowns on click outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (originRef.current && !originRef.current.contains(e.target as Node)) {
        setShowOriginDropdown(false);
      }
      if (destRef.current && !destRef.current.contains(e.target as Node)) {
        setShowDestDropdown(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    setSelectedOrigin(origin);
    setOriginQuery(origin.fullName || origin.name);
  }, [origin]);

  useEffect(() => {
    setSelectedDest(destination);
    setDestQuery(destination.fullName || destination.name);
  }, [destination]);

  // Debounced API search for Origin
  useEffect(() => {
    if (!originQuery || originQuery.trim().length < 2) {
      setOriginSuggestions([]);
      return;
    }
    const timer = setTimeout(async () => {
      setIsSearchingOrigin(true);
      try {
        const resp = await fetch(`/api/places?q=${encodeURIComponent(originQuery.trim())}`);
        if (resp.ok) {
          const data = await resp.json();
          setOriginSuggestions(data.results || []);
        }
      } catch (err) {
        console.error('Origin search error:', err);
      } finally {
        setIsSearchingOrigin(false);
      }
    }, 250);
    return () => clearTimeout(timer);
  }, [originQuery]);

  // Debounced API search for Destination
  useEffect(() => {
    if (!destQuery || destQuery.trim().length < 2) {
      setDestSuggestions([]);
      return;
    }
    const timer = setTimeout(async () => {
      setIsSearchingDest(true);
      try {
        const resp = await fetch(`/api/places?q=${encodeURIComponent(destQuery.trim())}`);
        if (resp.ok) {
          const data = await resp.json();
          setDestSuggestions(data.results || []);
        }
      } catch (err) {
        console.error('Dest search error:', err);
      } finally {
        setIsSearchingDest(false);
      }
    }, 250);
    return () => clearTimeout(timer);
  }, [destQuery]);

  const handleSwap = () => {
    const tempOrigin = selectedOrigin;
    const tempQuery = originQuery;
    setSelectedOrigin(selectedDest);
    setOriginQuery(destQuery);
    setSelectedDest(tempOrigin);
    setDestQuery(tempQuery);
    onSearch(selectedDest, tempOrigin);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSearch(selectedOrigin, selectedDest);
  };

  const getCategoryIcon = (category?: string, isTrek?: boolean) => {
    if (isTrek || category === 'mountain') return <Mountain className="w-4 h-4 text-amber-600" />;
    if (category === 'nature') return <TreePine className="w-4 h-4 text-emerald-600" />;
    if (category === 'city') return <Building2 className="w-4 h-4 text-sky-600" />;
    if (category === 'transit') return <Train className="w-4 h-4 text-indigo-600" />;
    if (category === 'landmark') return <Landmark className="w-4 h-4 text-purple-600" />;
    return <MapPin className="w-4 h-4 text-slate-400" />;
  };

  const quickPicks = [
    {
      emoji: '🌸',
      label: 'Valley of Flowers',
      origin: { id: 'delhi', name: 'New Delhi', country: 'India', lat: 28.6139, lon: 77.209, fullName: 'New Delhi, India' },
      dest: {
        id: 'vof',
        name: 'Valley of Flowers National Park',
        country: 'India',
        lat: 30.7431,
        lon: 79.6177,
        fullName: 'Valley of Flowers National Park, Ghangaria, Uttarakhand, India',
        isTrekOrPark: true,
        category: 'nature' as const,
      },
    },
    {
      emoji: '🗼',
      label: 'London → Paris',
      origin: { id: 'lon', name: 'London', country: 'United Kingdom', lat: 51.5074, lon: -0.1278, fullName: 'London, UK' },
      dest: { id: 'par', name: 'Paris', country: 'France', lat: 48.8566, lon: 2.3522, fullName: 'Paris, France' },
    },
    {
      emoji: '🚅',
      label: 'Tokyo → Kyoto',
      origin: { id: 'tok', name: 'Tokyo', country: 'Japan', lat: 35.6762, lon: 139.6503, fullName: 'Tokyo, Japan' },
      dest: { id: 'kyo', name: 'Kyoto', country: 'Japan', lat: 35.0116, lon: 135.7681, fullName: 'Kyoto, Japan' },
    },
    {
      emoji: '⛰️',
      label: 'Kedarnath Trek',
      origin: { id: 'rsh', name: 'Rishikesh', country: 'India', lat: 30.0869, lon: 78.2676, fullName: 'Rishikesh, Uttarakhand, India' },
      dest: { id: 'ked', name: 'Kedarnath Temple', country: 'India', lat: 30.7352, lon: 79.0669, fullName: 'Kedarnath, Rudraprayag, India', isTrekOrPark: true },
    },
    {
      emoji: '🏛️',
      label: 'Machu Picchu',
      origin: { id: 'cuz', name: 'Cusco', country: 'Peru', lat: -13.5319, lon: -71.9675, fullName: 'Cusco, Peru' },
      dest: { id: 'mp', name: 'Ciudadela de Machu Picchu', country: 'Peru', lat: -13.1631, lon: -72.545, fullName: 'Machu Picchu, Cusco, Peru', isTrekOrPark: true },
    },
    {
      emoji: '🏔️',
      label: 'Everest Base Camp',
      origin: { id: 'ktm', name: 'Kathmandu', country: 'Nepal', lat: 27.7172, lon: 85.324, fullName: 'Kathmandu, Nepal' },
      dest: { id: 'ebc', name: 'Everest Base Camp', country: 'Nepal', lat: 28.0041, lon: 86.8528, fullName: 'Everest Base Camp, Solukhumbu, Nepal', isTrekOrPark: true },
    },
  ];

  const handleSelectQuick = (item: (typeof quickPicks)[0]) => {
    setSelectedOrigin(item.origin);
    setOriginQuery(item.origin.fullName || item.origin.name);
    setSelectedDest(item.dest);
    setDestQuery(item.dest.fullName || item.dest.name);
    onSearch(item.origin, item.dest);
  };

  return (
    <header className="w-full bg-white/95 backdrop-blur-md border-b border-slate-200/80 sticky top-0 z-40 shadow-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3">
        {/* Brand & Global Action Bar */}
        <div className="flex items-center justify-between gap-4 mb-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-indigo-600 via-indigo-700 to-sky-500 flex items-center justify-center text-white shadow-md shadow-indigo-600/25">
              <Compass className="w-5 h-5 transition-transform hover:rotate-45" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-extrabold text-2xl tracking-tight text-slate-900 bg-gradient-to-r from-slate-900 via-indigo-950 to-indigo-700 bg-clip-text text-transparent">
                  ChaloBuddy
                </span>
                <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200/60 flex items-center gap-1">
                  <Sparkles className="w-3 h-3 text-indigo-600" />
                  Live Transit
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onOpenItinerary}
              className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs shadow-xs hover:shadow transition-all cursor-pointer"
            >
              <Bookmark className="w-3.5 h-3.5 text-indigo-400" />
              <span>Itinerary</span>
              {savedCount > 0 && (
                <span className="w-5 h-5 rounded-full bg-indigo-500 text-white text-[11px] flex items-center justify-center font-extrabold">
                  {savedCount}
                </span>
              )}
            </button>
          </div>
        </div>

        {/* Floating Input Group */}
        <form onSubmit={handleSubmit} className="bg-slate-50/90 border border-slate-200/90 p-1.5 rounded-2xl shadow-inner grid grid-cols-1 md:grid-cols-12 gap-1.5 items-center">
          {/* Origin Input */}
          <div ref={originRef} className="relative md:col-span-4">
            <div className="flex items-center bg-white rounded-xl border border-slate-200/70 hover:border-slate-300 focus-within:border-indigo-600 focus-within:ring-2 focus-within:ring-indigo-100 px-3.5 py-2 transition-all">
              <MapPin className="w-4 h-4 text-emerald-600 mr-2 flex-shrink-0" />
              <div className="w-full">
                <label className="block text-[10px] uppercase font-bold text-slate-400 tracking-wider">From</label>
                <input
                  type="text"
                  value={originQuery}
                  onChange={(e) => {
                    setOriginQuery(e.target.value);
                    setShowOriginDropdown(true);
                  }}
                  onFocus={() => setShowOriginDropdown(true)}
                  placeholder="Enter departure city, station, or airport..."
                  className="w-full bg-transparent text-sm font-semibold text-slate-900 focus:outline-none placeholder:text-slate-400 placeholder:font-normal"
                />
              </div>
              {isSearchingOrigin && <Loader2 className="w-4 h-4 text-slate-400 animate-spin ml-1 flex-shrink-0" />}
            </div>

            {/* Origin Autocomplete */}
            {showOriginDropdown && originSuggestions.length > 0 && (
              <div className="absolute left-0 right-0 top-full mt-2 bg-white border border-slate-200 rounded-2xl shadow-2xl z-50 max-h-72 overflow-y-auto py-1.5">
                {originSuggestions.map((place) => (
                  <button
                    key={place.id}
                    type="button"
                    onClick={() => {
                      setSelectedOrigin(place);
                      setOriginQuery(place.fullName || place.name);
                      setShowOriginDropdown(false);
                    }}
                    className="w-full text-left px-3.5 py-2 hover:bg-indigo-50/60 flex items-start gap-2.5 transition-colors border-b border-slate-50 last:border-0"
                  >
                    <div className="mt-0.5">{getCategoryIcon(place.category, place.isTrekOrPark)}</div>
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-bold text-slate-900 truncate">{place.name}</div>
                      <div className="text-xs text-slate-500 truncate">{place.subtitle}</div>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Swap Button */}
          <div className="flex justify-center md:col-span-1">
            <button
              type="button"
              onClick={handleSwap}
              className="p-2.5 rounded-xl bg-white border border-slate-200 hover:border-indigo-300 hover:bg-indigo-50 text-slate-600 hover:text-indigo-600 transition-all shadow-xs cursor-pointer"
              title="Swap From and To"
            >
              <ArrowLeftRight className="w-4 h-4" />
            </button>
          </div>

          {/* Destination Input */}
          <div ref={destRef} className="relative md:col-span-4">
            <div className="flex items-center bg-white rounded-xl border border-slate-200/70 hover:border-slate-300 focus-within:border-indigo-600 focus-within:ring-2 focus-within:ring-indigo-100 px-3.5 py-2 transition-all">
              <MapPin className="w-4 h-4 text-rose-600 mr-2 flex-shrink-0" />
              <div className="w-full">
                <label className="block text-[10px] uppercase font-bold text-slate-400 tracking-wider">To</label>
                <input
                  type="text"
                  value={destQuery}
                  onChange={(e) => {
                    setDestQuery(e.target.value);
                    setShowDestDropdown(true);
                  }}
                  onFocus={() => setShowDestDropdown(true)}
                  placeholder="Where to? (e.g. Valley of Flowers, Kedarnath...)"
                  className="w-full bg-transparent text-sm font-semibold text-slate-900 focus:outline-none placeholder:text-slate-400 placeholder:font-normal"
                />
              </div>
              {isSearchingDest && <Loader2 className="w-4 h-4 text-slate-400 animate-spin ml-1 flex-shrink-0" />}
            </div>

            {/* Destination Autocomplete */}
            {showDestDropdown && destSuggestions.length > 0 && (
              <div className="absolute left-0 right-0 top-full mt-2 bg-white border border-slate-200 rounded-2xl shadow-2xl z-50 max-h-72 overflow-y-auto py-1.5">
                {destSuggestions.map((place) => (
                  <button
                    key={place.id}
                    type="button"
                    onClick={() => {
                      setSelectedDest(place);
                      setDestQuery(place.fullName || place.name);
                      setShowDestDropdown(false);
                    }}
                    className="w-full text-left px-3.5 py-2 hover:bg-indigo-50/60 flex items-start gap-2.5 transition-colors border-b border-slate-50 last:border-0"
                  >
                    <div className="mt-0.5">{getCategoryIcon(place.category, place.isTrekOrPark)}</div>
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-bold text-slate-900 truncate">{place.name}</div>
                      <div className="text-xs text-slate-500 truncate">{place.subtitle}</div>
                    </div>
                    {place.isTrekOrPark && (
                      <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200/80 uppercase flex-shrink-0">
                        Trek / Park
                      </span>
                    )}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Date Picker & Search Button */}
          <div className="flex items-center gap-1.5 md:col-span-3">
            <div className="flex-1 flex items-center bg-white border border-slate-200/70 rounded-xl px-2.5 py-2.5">
              <Calendar className="w-4 h-4 text-slate-400 mr-1.5" />
              <input
                type="date"
                value={travelDate}
                onChange={(e) => setTravelDate(e.target.value)}
                className="w-full bg-transparent text-xs font-semibold text-slate-800 focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-sm shadow-md shadow-indigo-600/25 hover:shadow-lg transition-all flex items-center gap-2 cursor-pointer flex-shrink-0 disabled:opacity-50"
            >
              {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />}
              <span>{isLoading ? 'Routing' : 'Chalo'}</span>
            </button>
          </div>
        </form>

        {/* Quick Destination Pills */}
        <div className="flex items-center gap-2 mt-2.5 overflow-x-auto pb-0.5 no-scrollbar text-xs">
          <span className="text-slate-400 font-semibold whitespace-nowrap">Explore:</span>
          {quickPicks.map((p, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => handleSelectQuick(p)}
              className="px-2.5 py-1 rounded-xl bg-white hover:bg-indigo-50 hover:text-indigo-700 hover:border-indigo-200 text-slate-700 font-semibold transition-all whitespace-nowrap border border-slate-200/80 cursor-pointer shadow-2xs flex items-center gap-1.5"
            >
              <span>{p.emoji}</span>
              <span>{p.label}</span>
            </button>
          ))}
        </div>
      </div>
    </header>
  );
};
