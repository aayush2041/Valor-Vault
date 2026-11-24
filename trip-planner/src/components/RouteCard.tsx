import React from 'react';
import {
  Train,
  Plane,
  Bus,
  Car,
  Ship,
  Clock,
  Leaf,
  ChevronRight,
  ExternalLink,
  BookmarkPlus,
  ShieldCheck,
  CheckCircle2,
  Footprints,
} from 'lucide-react';
import { RouteOption, RouteLeg, TransitMode } from '../types/trip';

interface RouteCardProps {
  route: RouteOption;
  isSelected: boolean;
  onSelect: () => void;
  onSaveToTrip: (route: RouteOption) => void;
  onHoverLeg?: (leg: RouteLeg | null) => void;
}

export const getModeIcon = (mode: TransitMode, className = 'w-4 h-4') => {
  switch (mode) {
    case 'train':
      return <Train className={className} />;
    case 'flight':
      return <Plane className={className} />;
    case 'bus':
      return <Bus className={className} />;
    case 'drive':
      return <Car className={className} />;
    case 'ferry':
      return <Ship className={className} />;
    case 'trek':
      return <Footprints className={className} />;
    case 'transfer':
      return <Clock className={className} />;
    default:
      return <Train className={className} />;
  }
};

export const getModeColor = (mode: TransitMode) => {
  switch (mode) {
    case 'train':
      return 'bg-indigo-50 text-indigo-700 border-indigo-200/80';
    case 'flight':
      return 'bg-sky-50 text-sky-700 border-sky-200/80';
    case 'bus':
      return 'bg-amber-50 text-amber-700 border-amber-200/80';
    case 'drive':
      return 'bg-emerald-50 text-emerald-700 border-emerald-200/80';
    case 'ferry':
      return 'bg-teal-50 text-teal-700 border-teal-200/80';
    case 'trek':
      return 'bg-emerald-50 text-emerald-800 border-emerald-200/80';
    default:
      return 'bg-slate-50 text-slate-700 border-slate-200/80';
  }
};

export const RouteCard: React.FC<RouteCardProps> = ({
  route,
  isSelected,
  onSelect,
  onSaveToTrip,
  onHoverLeg,
}) => {
  const hours = Math.floor(route.totalDurationMinutes / 60);
  const minutes = route.totalDurationMinutes % 60;

  const getBadgeStyle = (badge?: string) => {
    switch (badge) {
      case 'Recommended':
        return 'bg-indigo-600 text-white';
      case 'Fastest':
        return 'bg-sky-600 text-white';
      case 'Cheapest':
        return 'bg-emerald-600 text-white';
      case 'Eco-Choice':
        return 'bg-teal-600 text-white';
      case 'Adventure':
        return 'bg-amber-600 text-white';
      default:
        return 'bg-slate-700 text-white';
    }
  };

  return (
    <div
      onClick={onSelect}
      className={`bg-white rounded-2xl border transition-all cursor-pointer p-4.5 relative ${
        isSelected
          ? 'border-indigo-600 ring-2 ring-indigo-100 shadow-md'
          : 'border-slate-200/80 hover:border-slate-300 hover:shadow-sm'
      }`}
    >
      {/* Top Header Row */}
      <div className="flex items-center justify-between gap-2 mb-2.5">
        <div className="flex items-center gap-1.5 flex-wrap">
          <div
            className={`px-2.5 py-1 rounded-xl border flex items-center gap-1.5 font-bold text-xs ${getModeColor(
              route.primaryMode
            )}`}
          >
            {getModeIcon(route.primaryMode, 'w-3.5 h-3.5')}
            <span className="capitalize">{route.primaryMode}</span>
          </div>

          {route.modes.length > 1 && (
            <div className="flex items-center text-slate-400 text-xs">
              {route.modes.map((m, i) => (
                <span key={i} className="flex items-center">
                  {i > 0 && <span className="mx-1 text-slate-300">+</span>}
                  {getModeIcon(m, 'w-3 h-3 text-slate-500')}
                </span>
              ))}
            </div>
          )}
        </div>

        {route.badge && (
          <span
            className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider ${getBadgeStyle(
              route.badge
            )}`}
          >
            {route.badge}
          </span>
        )}
      </div>

      {/* Main Info: Title, Cost, Duration */}
      <div className="flex items-start justify-between gap-3 mb-2">
        <div>
          <h3 className="font-bold text-slate-900 text-base leading-snug">{route.title}</h3>
          <p className="text-xs text-slate-500 mt-0.5 line-clamp-1">{route.description}</p>
        </div>

        <div className="text-right flex-shrink-0">
          <div className="text-lg font-extrabold text-slate-900 font-mono tracking-tight">
            ${route.costMin} – ${route.costMax}
          </div>
          <div className="text-xs font-bold text-indigo-700 bg-indigo-50/80 px-2 py-0.5 rounded-md inline-block mt-0.5">
            {hours > 0 ? `${hours}h ` : ''}
            {minutes}m
          </div>
        </div>
      </div>

      {/* Stats Line */}
      <div className="flex items-center gap-3 pt-2.5 border-t border-slate-100 text-xs text-slate-600 font-medium">
        <span className="flex items-center gap-1">
          <Clock className="w-3.5 h-3.5 text-slate-400" />
          {route.transfersCount === 0 ? 'Direct route' : `${route.transfersCount} transfer(s)`}
        </span>

        <span className="text-slate-300">•</span>

        <span className="flex items-center gap-1">
          <Leaf className="w-3.5 h-3.5 text-emerald-600" />
          <span className="text-emerald-700 font-semibold">{route.totalCo2Kg} kg CO₂</span>
        </span>

        <span className="text-slate-300">•</span>

        <span className="font-mono text-slate-500">{route.totalDistanceKm} km</span>

        <div className="ml-auto flex items-center gap-2">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onSaveToTrip(route);
            }}
            className="p-1.5 rounded-lg text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 transition-colors"
            title="Save to Itinerary"
          >
            <BookmarkPlus className="w-4 h-4" />
          </button>
          <ChevronRight
            className={`w-4 h-4 text-slate-400 transition-transform ${isSelected ? 'rotate-90 text-indigo-600' : ''}`}
          />
        </div>
      </div>

      {/* Detailed Itinerary Steps (when selected) */}
      {isSelected && (
        <div className="mt-4 pt-3.5 border-t border-slate-200/80 space-y-3">
          <div className="flex items-center justify-between text-xs font-bold text-slate-700 mb-1">
            <span>DETAILED ITINERARY</span>
            <span className="text-[11px] font-semibold text-emerald-700 flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
              Direct Official Operators
            </span>
          </div>

          <div className="relative pl-5 border-l-2 border-slate-200 space-y-3">
            {route.legs.map((leg, index) => (
              <div
                key={leg.id}
                onMouseEnter={() => onHoverLeg?.(leg)}
                onMouseLeave={() => onHoverLeg?.(null)}
                className="relative group p-2.5 rounded-xl hover:bg-slate-50 transition-colors border border-transparent hover:border-slate-200"
              >
                {/* Step Pin */}
                <span className="absolute -left-[27px] top-3.5 w-3.5 h-3.5 rounded-full bg-white border-2 border-indigo-600 flex items-center justify-center">
                  <span className="w-1.5 h-1.5 rounded-full bg-indigo-600"></span>
                </span>

                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-[11px] uppercase px-2 py-0.5 rounded-md bg-slate-100 text-slate-800">
                      Step {index + 1}: {leg.mode}
                    </span>
                    {leg.lineOrFlightNumber && (
                      <span className="text-[11px] font-mono font-semibold text-slate-600">
                        {leg.lineOrFlightNumber}
                      </span>
                    )}
                  </div>

                  <span className="text-xs font-bold text-slate-800 font-mono">
                    {Math.floor(leg.durationMinutes / 60) > 0 ? `${Math.floor(leg.durationMinutes / 60)}h ` : ''}
                    {leg.durationMinutes % 60}m
                  </span>
                </div>

                <div className="mt-1 text-xs">
                  <div className="font-bold text-slate-900">
                    {leg.fromName} → {leg.toName}
                  </div>
                  <div className="text-slate-500 mt-0.5">{leg.frequencyDescription}</div>
                  {leg.notes && <div className="text-slate-500 italic mt-0.5">{leg.notes}</div>}
                </div>

                {/* Operator information & direct link */}
                <div className="mt-2 pt-2 border-t border-slate-100 flex items-center justify-between text-xs">
                  <div className="flex items-center gap-1.5 text-slate-600">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                    <span className="font-medium text-[11px]">Operator: {leg.operatorName}</span>
                  </div>

                  <a
                    href={leg.operatorOfficialUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={(e) => e.stopPropagation()}
                    className="inline-flex items-center gap-1 font-bold text-indigo-600 hover:text-indigo-700 hover:underline text-[11px] px-2 py-0.5 rounded-md bg-indigo-50 border border-indigo-100"
                  >
                    <span>Direct Official Site</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              </div>
            ))}
          </div>

          {/* Action Row */}
          <div className="pt-2">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onSaveToTrip(route);
              }}
              className="w-full py-2.5 px-4 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs flex items-center justify-center gap-2 transition-all shadow-sm cursor-pointer"
            >
              <BookmarkPlus className="w-4 h-4 text-indigo-400" />
              <span>Add to My Trip Itinerary</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
