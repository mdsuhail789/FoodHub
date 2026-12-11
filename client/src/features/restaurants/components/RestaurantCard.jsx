import { Link } from "react-router-dom";
import { MapPin, Navigation } from "lucide-react";
import { Badge } from "../../../components/ui/Badge";
import { Card } from "../../../components/ui/Card";

export function RestaurantCard({ restaurant }) {
  const isOpen = restaurant.isOpen !== false;

  return (
    <Link to={`/restaurants/${restaurant._id}`} className="group block h-full">
      <Card className="flex h-full flex-col justify-between overflow-hidden transition-all duration-200 group-hover:-translate-y-0.5">
        <div className="h-28 bg-gradient-to-br from-[#F97316] via-orange-500 to-amber-400 p-4 text-white">
          <div className="flex items-start justify-between gap-2">
            <span className="rounded-full bg-slate-900/30 px-3 py-1 text-[11px] font-semibold backdrop-blur-xs">
              {restaurant.city}
            </span>
            <Badge variant={isOpen ? "success" : "danger"}>
              {isOpen ? "Open Now" : "Closed"}
            </Badge>
          </div>
          {restaurant.distanceInMeters !== undefined && (
            <div className="mt-5 inline-flex items-center gap-1 rounded-full bg-white/95 px-2.5 py-0.5 text-xs font-semibold text-slate-900 shadow-xs">
              <Navigation className="h-3 w-3 text-[#F97316]" />
              {restaurant.distanceInMeters < 1000
                ? `${Math.round(restaurant.distanceInMeters)} m away`
                : `${(restaurant.distanceInMeters / 1000).toFixed(1)} km away`}
            </div>
          )}
        </div>

        <div className="flex flex-1 flex-col justify-between p-5">
          <div>
            <h3 className="text-lg font-bold text-slate-900 group-hover:text-[#F97316]">
              {restaurant.name}
            </h3>
            {restaurant.area && (
              <p className="mt-1 flex items-center gap-1 text-xs text-slate-500">
                <MapPin className="h-3.5 w-3.5 shrink-0 text-[#F97316]" />
                {restaurant.area}, {restaurant.city}
              </p>
            )}
          </div>

          <div className="mt-4 flex flex-wrap gap-1.5">
            {(restaurant.cuisines || []).slice(0, 3).map((cuisine) => (
              <span
                key={cuisine}
                className="rounded-full bg-orange-50 px-2.5 py-1 text-xs font-medium text-slate-700"
              >
                {cuisine}
              </span>
            ))}
          </div>
        </div>
      </Card>
    </Link>
  );
}
