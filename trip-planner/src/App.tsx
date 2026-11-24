import React, { useState, useEffect } from 'react';
import confetti from 'canvas-confetti';
import { Compass, Info, Loader2 } from 'lucide-react';
import { CityLocation, RouteOption, RouteLeg, TransitMode, SortFilterOption, ItineraryItem } from './types/trip';
import { searchRoutesAsync, sortRoutes } from './services/routingEngine';
import { SearchHeader } from './components/SearchHeader';
import { RouteMap } from './components/RouteMap';
import { FilterBar } from './components/FilterBar';
import { RouteCard } from './components/RouteCard';
import { SavedTripsDrawer } from './components/SavedTripsDrawer';

export const App: React.FC = () => {
  // Default to New Delhi -> Valley of Flowers National Park
  const [origin, setOrigin] = useState<CityLocation>({
    id: 'delhi',
    name: 'New Delhi',
    country: 'India',
    lat: 28.6139,
    lon: 77.209,
    fullName: 'New Delhi, India',
    railHub: 'New Delhi (NDLS)',
    iata: 'DEL',
  });
  const [destination, setDestination] = useState<CityLocation>({
    id: 'vof',
    name: 'Valley of Flowers National Park',
    country: 'India',
    lat: 30.7431,
    lon: 79.6177,
    fullName: 'Valley of Flowers National Park, Ghangaria, Uttarakhand, India',
    isTrekOrPark: true,
    category: 'nature',
  });

  const [routes, setRoutes] = useState<RouteOption[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [selectedRouteId, setSelectedRouteId] = useState<string | null>(null);
  const [selectedLeg, setSelectedLeg] = useState<RouteLeg | null>(null);
  const [selectedMode, setSelectedMode] = useState<TransitMode | 'all'>('all');
  const [sortOption, setSortOption] = useState<SortFilterOption>('recommended');
  const [savedTrips, setSavedTrips] = useState<ItineraryItem[]>(() => {
    try {
      const stored = localStorage.getItem('chalobuddy_saved_trips');
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  });
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  // Compute routes asynchronously when origin or destination changes
  useEffect(() => {
    let isMounted = true;
    setIsLoading(true);

    searchRoutesAsync(origin, destination)
      .then((results) => {
        if (!isMounted) return;
        setRoutes(results);
        if (results.length > 0) {
          setSelectedRouteId(results[0].id);
        } else {
          setSelectedRouteId(null);
        }
        setSelectedLeg(null);
      })
      .catch((err) => {
        console.error('Routing calculation error:', err);
      })
      .finally(() => {
        if (isMounted) setIsLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, [origin, destination]);

  // Persist saved trips
  useEffect(() => {
    try {
      localStorage.setItem('chalobuddy_saved_trips', JSON.stringify(savedTrips));
    } catch {
      // localStorage error handling
    }
  }, [savedTrips]);

  const handleSearch = (newOrigin: CityLocation, newDest: CityLocation) => {
    setOrigin(newOrigin);
    setDestination(newDest);
  };

  const handleSaveToTrip = (route: RouteOption) => {
    const newItem: ItineraryItem = {
      id: `trip_${Date.now()}_${Math.random().toString(36).substr(2, 4)}`,
      tripId: 'default',
      dayNumber: savedTrips.length + 1,
      route,
      origin,
      destination,
      date: new Date().toISOString().split('T')[0],
      notes: '',
    };
    setSavedTrips((prev) => [...prev, newItem]);

    try {
      confetti({
        particleCount: 50,
        spread: 60,
        origin: { y: 0.8 },
      });
    } catch {
      // Confetti fallback
    }
  };

  const handleRemoveSavedItem = (id: string) => {
    setSavedTrips((prev) => prev.filter((item) => item.id !== id));
  };

  const handleClearAllSaved = () => {
    if (window.confirm('Clear all items from your itinerary?')) {
      setSavedTrips([]);
    }
  };

  const filteredRoutes = routes.filter((r) => {
    if (selectedMode === 'all') return true;
    return r.primaryMode === selectedMode || r.modes.includes(selectedMode);
  });

  const sortedRoutes = sortRoutes(filteredRoutes, sortOption);
  const activeRoute = routes.find((r) => r.id === selectedRouteId) || routes[0] || null;

  return (
    <div className="min-h-screen flex flex-col bg-slate-100/70 font-sans">
      {/* Sleek App Navigation & Search Header */}
      <SearchHeader
        origin={origin}
        destination={destination}
        onSearch={handleSearch}
        isLoading={isLoading}
        savedCount={savedTrips.length}
        onOpenItinerary={() => setIsDrawerOpen(true)}
      />

      {/* Main Content Workspace */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-5">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Left Column: Filters & Route Options (7 cols) */}
          <div className="lg:col-span-7 space-y-3.5">
            <FilterBar
              selectedMode={selectedMode}
              onSelectMode={setSelectedMode}
              sortOption={sortOption}
              onSortChange={setSortOption}
              resultsCount={sortedRoutes.length}
            />

            {/* Route Cards List */}
            <div className="space-y-3">
              {isLoading ? (
                <div className="bg-white rounded-2xl border border-slate-200/90 p-12 text-center shadow-xs">
                  <Loader2 className="w-8 h-8 text-indigo-600 animate-spin mx-auto mb-3" />
                  <h3 className="font-bold text-slate-800 text-sm">Discovering routes...</h3>
                  <p className="text-xs text-slate-400 mt-1">
                    Calculating trains, flights, mountain coaches, and trails
                  </p>
                </div>
              ) : sortedRoutes.length === 0 ? (
                <div className="bg-white rounded-2xl border border-slate-200/90 p-8 text-center shadow-xs">
                  <Info className="w-8 h-8 text-slate-400 mx-auto mb-2" />
                  <h3 className="font-bold text-slate-800 text-sm">No routes found for this filter</h3>
                  <p className="text-xs text-slate-500 mt-1">
                    Switch to "All Modes" to view every available transit option.
                  </p>
                </div>
              ) : (
                sortedRoutes.map((route) => (
                  <RouteCard
                    key={route.id}
                    route={route}
                    isSelected={selectedRouteId === route.id}
                    onSelect={() => setSelectedRouteId(route.id)}
                    onSaveToTrip={handleSaveToTrip}
                    onHoverLeg={setSelectedLeg}
                  />
                ))
              )}
            </div>
          </div>

          {/* Right Column: Sticky Live Map (5 cols) */}
          <div className="lg:col-span-5 sticky top-[138px]">
            <div className="bg-white rounded-2xl border border-slate-200/90 shadow-sm overflow-hidden p-2 space-y-2">
              <div className="flex items-center justify-between px-2 pt-1">
                <div className="flex items-center gap-1.5 text-xs font-extrabold text-slate-800">
                  <Compass className="w-4 h-4 text-indigo-600" />
                  <span>Route Map</span>
                </div>
                {activeRoute && (
                  <span className="text-[11px] font-bold text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded-md border border-indigo-100">
                    {activeRoute.title}
                  </span>
                )}
              </div>

              <div className="h-[calc(100vh-215px)] min-h-[460px] w-full">
                <RouteMap
                  origin={origin}
                  destination={destination}
                  selectedRoute={activeRoute}
                  selectedLeg={selectedLeg}
                />
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Saved Trips Drawer */}
      <SavedTripsDrawer
        isOpen={isDrawerOpen}
        onClose={() => setIsDrawerOpen(false)}
        items={savedTrips}
        onRemoveItem={handleRemoveSavedItem}
        onClearAll={handleClearAllSaved}
      />
    </div>
  );
};

export default App;
