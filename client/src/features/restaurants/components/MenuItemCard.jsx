import { Minus, Plus, UtensilsCrossed } from "lucide-react";
import { Badge } from "../../../components/ui/Badge";
import { Button } from "../../../components/ui/Button";
import { formatCurrency } from "../../../utils/formatCurrency";

export function MenuItemCard({ item, quantity, canOrder, restaurantOpen, onAdd, onUpdateQty }) {
  const unavailable = !item.isAvailable || !restaurantOpen;
  const imageUrl = item.image?.url;

  return (
    <div className="flex items-center justify-between gap-4 rounded-2xl border border-orange-100/80 bg-white p-4 shadow-sm transition-shadow duration-200 hover:shadow-lg">
      <div className="flex min-w-0 flex-1 items-center gap-3.5">
        {imageUrl ? (
          <img
            src={imageUrl}
            alt={item.name}
            className="h-20 w-20 shrink-0 rounded-xl border border-orange-100 object-cover"
          />
        ) : (
          <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-xl border border-orange-100 bg-orange-50/70 text-[#F97316]/50">
            <UtensilsCrossed className="h-6 w-6" />
          </div>
        )}

        <div className="min-w-0 flex-1 space-y-1">
          <div className="flex items-center gap-2">
            <span
              className={`inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-xs border ${
                item.isVeg ? "border-emerald-600" : "border-red-600"
              }`}
              title={item.isVeg ? "Vegetarian" : "Non-Vegetarian"}
            >
              <span
                className={`h-2 w-2 rounded-full ${
                  item.isVeg ? "bg-emerald-600" : "bg-red-600"
                }`}
              />
            </span>
            <h4 className="truncate font-bold text-slate-900">{item.name}</h4>
            {!item.isAvailable && <Badge variant="danger">Sold out</Badge>}
          </div>
          <p className="text-xs text-slate-500">{item.category || "Other"}</p>
          {item.description && (
            <p className="line-clamp-2 text-xs text-slate-500">{item.description}</p>
          )}
          <p className="text-sm font-bold text-slate-900">{formatCurrency(item.price)}</p>
        </div>
      </div>

      {canOrder && (
        <div className="shrink-0">
          {quantity > 0 ? (
            <div className="inline-flex items-center gap-2 rounded-xl border border-[#F97316] bg-orange-50 px-2 py-1">
              <button
                type="button"
                onClick={() => onUpdateQty(item._id, -1)}
                className="rounded-lg p-1 text-[#F97316] hover:bg-orange-100 cursor-pointer"
                aria-label="Decrease quantity"
              >
                <Minus className="h-3.5 w-3.5" />
              </button>
              <span className="min-w-5 text-center text-sm font-bold text-[#F97316]">
                {quantity}
              </span>
              <button
                type="button"
                onClick={() => onUpdateQty(item._id, 1)}
                disabled={quantity >= 20}
                className="rounded-lg p-1 text-[#F97316] hover:bg-orange-100 disabled:opacity-40 cursor-pointer"
                aria-label="Increase quantity"
              >
                <Plus className="h-3.5 w-3.5" />
              </button>
            </div>
          ) : (
            <Button size="sm" disabled={unavailable} onClick={() => onAdd(item)}>
              Add +
            </Button>
          )}
        </div>
      )}
    </div>
  );
}
