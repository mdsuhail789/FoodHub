import { UtensilsCrossed } from "lucide-react";
import { EmptyState } from "../../../components/ui/EmptyState";
import { CardGridSkeleton } from "../../../components/ui/Skeleton";
import { MENU_CATEGORIES } from "../../../constants/cuisines";
import { MenuItemCard } from "./MenuItemCard";

export function MenuList({
  items,
  loading,
  category,
  onCategoryChange,
  isVeg,
  onIsVegChange,
  cartItems,
  canOrder,
  restaurantOpen,
  onAddItem,
  onUpdateQty,
}) {
  const qtyById = new Map(cartItems.map((entry) => [entry.menuItem._id, entry.quantity]));

  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-xl font-bold text-slate-900">Menu</h2>
        <div className="flex flex-wrap items-center gap-2">
          <select
            value={category}
            onChange={(e) => onCategoryChange(e.target.value)}
            className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 focus:border-[#F97316] focus:outline-none"
          >
            <option value="">All Categories</option>
            {MENU_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>

          <div className="inline-flex rounded-xl border border-slate-200 bg-white p-1 text-xs font-semibold">
            {[
              { value: "all", label: "All" },
              { value: "veg", label: "Veg" },
              { value: "nonveg", label: "Non-Veg" },
            ].map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() => onIsVegChange(opt.value)}
                className={`rounded-lg px-3 py-1.5 transition-colors cursor-pointer ${
                  isVeg === opt.value
                    ? "bg-[#F97316] text-white"
                    : "text-slate-600 hover:bg-orange-50"
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {loading ? (
        <CardGridSkeleton count={4} colsClass="md:grid-cols-2" />
      ) : items.length === 0 ? (
        <EmptyState
          icon={UtensilsCrossed}
          title="No menu items match your filters"
          description="Try clearing the category or dietary filter."
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {items.map((item) => (
            <MenuItemCard
              key={item._id}
              item={item}
              quantity={qtyById.get(item._id) || 0}
              canOrder={canOrder}
              restaurantOpen={restaurantOpen}
              onAdd={onAddItem}
              onUpdateQty={onUpdateQty}
            />
          ))}
        </div>
      )}
    </section>
  );
}
