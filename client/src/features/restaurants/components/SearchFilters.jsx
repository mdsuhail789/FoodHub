import { MapPin, Search, X } from "lucide-react";
import { Button } from "../../../components/ui/Button";
import { CITIES } from "../../../constants/cities";
import { CUISINES } from "../../../constants/cuisines";

export function SearchFilters({
  searchText,
  onSearchChange,
  city,
  onCityChange,
  cuisine,
  onCuisineChange,
  nearbyCoords,
  onUseNearby,
  onClearNearby,
  geoLoading,
  cuisineCounts,
}) {
  return (
    <div className="space-y-4 rounded-2xl border border-orange-100 bg-white p-4 shadow-sm sm:p-5">
      <div className="grid grid-cols-1 gap-3 md:grid-cols-12">
        <div className="relative md:col-span-5">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search kitchens (e.g. Biryani, Spice, Pizza)..."
            value={searchText}
            onChange={(e) => onSearchChange(e.target.value)}
            disabled={Boolean(nearbyCoords)}
            className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-4 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#F97316] focus:outline-none focus:ring-2 focus:ring-[#F97316]/20 disabled:bg-slate-100"
          />
        </div>

        <div className="md:col-span-3">
          <select
            value={city}
            onChange={(e) => onCityChange(e.target.value)}
            disabled={Boolean(nearbyCoords)}
            className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#F97316] focus:outline-none focus:ring-2 focus:ring-[#F97316]/20 disabled:bg-slate-100"
          >
            <option value="">All Cities</option>
            {CITIES.map((c) => (
              <option key={c.name} value={c.name}>
                {c.name}
              </option>
            ))}
          </select>
        </div>

        <div className="md:col-span-2">
          <select
            value={cuisine}
            onChange={(e) => onCuisineChange(e.target.value)}
            disabled={Boolean(nearbyCoords)}
            className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#F97316] focus:outline-none focus:ring-2 focus:ring-[#F97316]/20 disabled:bg-slate-100"
          >
            <option value="">All Cuisines</option>
            {CUISINES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>

        <div className="md:col-span-2">
          {nearbyCoords ? (
            <Button variant="secondary" className="w-full py-2.5" onClick={onClearNearby}>
              <X className="h-4 w-4" />
              Clear Nearby
            </Button>
          ) : (
            <Button
              variant="secondary"
              className="w-full py-2.5"
              onClick={onUseNearby}
              disabled={geoLoading}
            >
              <MapPin className="h-4 w-4 text-[#F97316]" />
              {geoLoading ? "Locating..." : "Near Me"}
            </Button>
          )}
        </div>
      </div>

      {cuisineCounts.length > 0 && (
        <div className="flex flex-wrap items-center gap-2 border-t border-slate-100 pt-3">
          <span className="text-xs font-semibold text-slate-500">Cuisine facets:</span>
          {cuisineCounts.map((item) => (
            <button
              key={item.cuisine}
              type="button"
              onClick={() => onCuisineChange(cuisine === item.cuisine ? "" : item.cuisine)}
              className={`rounded-full border px-3 py-1 text-xs font-medium transition-colors cursor-pointer ${
                cuisine === item.cuisine
                  ? "border-[#F97316] bg-[#F97316] text-white"
                  : "border-orange-200 bg-orange-50 text-slate-700 hover:bg-orange-100"
              }`}
            >
              {item.cuisine} ({item.count})
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
