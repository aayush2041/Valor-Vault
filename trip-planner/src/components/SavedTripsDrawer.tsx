import React from 'react';
import {
  X,
  Printer,
  Download,
  Trash2,
  Calendar,
  DollarSign,
  Leaf,
  Clock,
  Compass,
  FileText,
} from 'lucide-react';
import { ItineraryItem } from '../types/trip';
import { getModeIcon } from './RouteCard';

interface SavedTripsDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  items: ItineraryItem[];
  onRemoveItem: (id: string) => void;
  onClearAll: () => void;
}

export const SavedTripsDrawer: React.FC<SavedTripsDrawerProps> = ({
  isOpen,
  onClose,
  items,
  onRemoveItem,
  onClearAll,
}) => {
  if (!isOpen) return null;

  const totalCostMin = items.reduce((acc, item) => acc + item.route.costMin, 0);
  const totalCostMax = items.reduce((acc, item) => acc + item.route.costMax, 0);
  const totalCo2 = items.reduce((acc, item) => acc + item.route.totalCo2Kg, 0);
  const totalDistance = items.reduce((acc, item) => acc + item.route.totalDistanceKm, 0);

  const handlePrint = () => {
    window.print();
  };

  const handleExportJson = () => {
    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(items, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', dataStr);
    downloadAnchor.setAttribute('download', `omniway-itinerary-${new Date().toISOString().slice(0, 10)}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  return (
    <div className="fixed inset-0 z-50 overflow-hidden">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm transition-opacity"
        onClick={onClose}
      />

      <div className="fixed inset-y-0 right-0 max-w-full flex pl-10">
        <div className="w-screen max-w-md bg-white shadow-2xl flex flex-col">
          {/* Header */}
          <div className="p-5 border-b border-slate-200 flex items-center justify-between bg-slate-50">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-sky-600 text-white flex items-center justify-center font-bold">
                <Compass className="w-4 h-4" />
              </div>
              <div>
                <h2 className="font-extrabold text-slate-900 text-base">My Trip Itinerary</h2>
                <p className="text-xs text-slate-500">{items.length} saved travel leg(s)</p>
              </div>
            </div>

            <button
              onClick={onClose}
              className="p-2 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-200 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Itinerary Summary Header */}
          {items.length > 0 && (
            <div className="p-4 bg-gradient-to-r from-sky-50 to-indigo-50 border-b border-sky-100 grid grid-cols-3 gap-2 text-center">
              <div className="bg-white/80 backdrop-blur p-2.5 rounded-xl border border-sky-100">
                <div className="text-[10px] uppercase font-bold text-slate-500">Est. Budget</div>
                <div className="font-extrabold text-sm text-slate-900 mt-0.5">
                  ${totalCostMin}–${totalCostMax}
                </div>
              </div>
              <div className="bg-white/80 backdrop-blur p-2.5 rounded-xl border border-sky-100">
                <div className="text-[10px] uppercase font-bold text-slate-500">Total Carbon</div>
                <div className="font-extrabold text-sm text-emerald-700 mt-0.5 flex items-center justify-center gap-1">
                  <Leaf className="w-3 h-3 text-emerald-600" />
                  {totalCo2} kg
                </div>
              </div>
              <div className="bg-white/80 backdrop-blur p-2.5 rounded-xl border border-sky-100">
                <div className="text-[10px] uppercase font-bold text-slate-500">Distance</div>
                <div className="font-extrabold text-sm text-slate-900 mt-0.5">
                  {totalDistance} km
                </div>
              </div>
            </div>
          )}

          {/* Itinerary Items List */}
          <div className="flex-1 overflow-y-auto p-5 space-y-4">
            {items.length === 0 ? (
              <div className="text-center py-16 px-4">
                <div className="w-12 h-12 rounded-2xl bg-slate-100 text-slate-400 flex items-center justify-center mx-auto mb-3">
                  <FileText className="w-6 h-6" />
                </div>
                <h3 className="font-bold text-slate-800 text-sm">Your Itinerary is Empty</h3>
                <p className="text-xs text-slate-500 max-w-xs mx-auto mt-1">
                  Search for routes and click "Add to My Trip Itinerary" to organize your multi-destination travel plan.
                </p>
              </div>
            ) : (
              items.map((item, index) => (
                <div
                  key={item.id}
                  className="bg-slate-50 rounded-2xl p-4 border border-slate-200 relative group hover:border-slate-300 transition-all"
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-[11px] font-bold px-2 py-0.5 rounded-md bg-sky-100 text-sky-800">
                      Day {item.dayNumber}
                    </span>
                    <button
                      onClick={() => onRemoveItem(item.id)}
                      className="text-slate-400 hover:text-rose-600 p-1 rounded-md transition-colors"
                      title="Remove from itinerary"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div className="flex items-center gap-2">
                    <div className="p-2 rounded-xl bg-white border border-slate-200 text-slate-700">
                      {getModeIcon(item.route.primaryMode, 'w-4 h-4')}
                    </div>
                    <div>
                      <h4 className="font-bold text-slate-900 text-sm">
                        {item.origin.name} → {item.destination.name}
                      </h4>
                      <p className="text-xs text-slate-500 font-medium">{item.route.title}</p>
                    </div>
                  </div>

                  <div className="mt-3 pt-2.5 border-t border-slate-200/80 flex items-center justify-between text-xs font-semibold text-slate-600">
                    <span className="flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5 text-slate-400" />
                      {Math.floor(item.route.totalDurationMinutes / 60)}h{' '}
                      {item.route.totalDurationMinutes % 60}m
                    </span>
                    <span className="text-slate-900 font-bold">
                      ${item.route.costMin} – ${item.route.costMax}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Footer Actions */}
          {items.length > 0 && (
            <div className="p-4 border-t border-slate-200 bg-slate-50 space-y-2">
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={handlePrint}
                  className="py-2.5 px-3 rounded-xl border border-slate-300 hover:bg-white text-slate-700 font-bold text-xs flex items-center justify-center gap-2 transition-all"
                >
                  <Printer className="w-4 h-4 text-slate-500" />
                  <span>Print Itinerary</span>
                </button>
                <button
                  onClick={handleExportJson}
                  className="py-2.5 px-3 rounded-xl border border-slate-300 hover:bg-white text-slate-700 font-bold text-xs flex items-center justify-center gap-2 transition-all"
                >
                  <Download className="w-4 h-4 text-slate-500" />
                  <span>Export JSON</span>
                </button>
              </div>

              <button
                onClick={onClearAll}
                className="w-full py-2 text-center text-xs font-medium text-rose-600 hover:text-rose-700 transition-colors"
              >
                Clear Entire Itinerary
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
