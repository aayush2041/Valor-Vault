import React from 'react';
import {
  SlidersHorizontal,
  Train,
  Plane,
  Bus,
  Car,
  Ship,
  Sparkles,
  Zap,
  DollarSign,
  Leaf,
  Layers,
} from 'lucide-react';
import { TransitMode, SortFilterOption } from '../types/trip';

interface FilterBarProps {
  selectedMode: TransitMode | 'all';
  onSelectMode: (mode: TransitMode | 'all') => void;
  sortOption: SortFilterOption;
  onSortChange: (sort: SortFilterOption) => void;
  resultsCount: number;
}

export const FilterBar: React.FC<FilterBarProps> = ({
  selectedMode,
  onSelectMode,
  sortOption,
  onSortChange,
  resultsCount,
}) => {
  const modes: { id: TransitMode | 'all'; label: string; icon: React.ReactNode }[] = [
    { id: 'all', label: 'All Modes', icon: <Layers className="w-3.5 h-3.5" /> },
    { id: 'train', label: 'Trains', icon: <Train className="w-3.5 h-3.5" /> },
    { id: 'flight', label: 'Flights', icon: <Plane className="w-3.5 h-3.5" /> },
    { id: 'bus', label: 'Buses', icon: <Bus className="w-3.5 h-3.5" /> },
    { id: 'drive', label: 'Driving', icon: <Car className="w-3.5 h-3.5" /> },
    { id: 'ferry', label: 'Ferries', icon: <Ship className="w-3.5 h-3.5" /> },
  ];

  const sorts: { id: SortFilterOption; label: string; icon: React.ReactNode }[] = [
    { id: 'recommended', label: 'Recommended', icon: <Sparkles className="w-3.5 h-3.5" /> },
    { id: 'fastest', label: 'Fastest', icon: <Zap className="w-3.5 h-3.5" /> },
    { id: 'cheapest', label: 'Cheapest', icon: <DollarSign className="w-3.5 h-3.5" /> },
    { id: 'eco', label: 'Eco-Choice', icon: <Leaf className="w-3.5 h-3.5" /> },
  ];

  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 p-3.5 shadow-sm space-y-3">
      {/* Mode Filters */}
      <div className="flex items-center justify-between flex-wrap gap-2">
        <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 no-scrollbar">
          {modes.map((m) => {
            const active = selectedMode === m.id;
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => onSelectMode(m.id)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl font-bold text-xs transition-all whitespace-nowrap ${
                  active
                    ? 'bg-slate-900 text-white shadow-sm'
                    : 'bg-slate-100 hover:bg-slate-200 text-slate-600'
                }`}
              >
                {m.icon}
                <span>{m.label}</span>
              </button>
            );
          })}
        </div>

        <span className="text-xs font-semibold text-slate-500 ml-auto">
          {resultsCount} route option(s)
        </span>
      </div>

      {/* Sort Criteria */}
      <div className="flex items-center justify-between pt-2.5 border-t border-slate-100 flex-wrap gap-2">
        <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1">
          <SlidersHorizontal className="w-3 h-3" />
          Sort by:
        </span>

        <div className="flex items-center gap-1.5 flex-wrap">
          {sorts.map((s) => {
            const active = sortOption === s.id;
            return (
              <button
                key={s.id}
                type="button"
                onClick={() => onSortChange(s.id)}
                className={`flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold transition-colors ${
                  active
                    ? 'bg-sky-100 text-sky-800 border border-sky-200'
                    : 'text-slate-600 hover:bg-slate-100 border border-transparent'
                }`}
              >
                {s.icon}
                <span>{s.label}</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
