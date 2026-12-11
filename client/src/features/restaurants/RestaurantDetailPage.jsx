import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, MapPin, ShoppingBag } from "lucide-react";
import { Badge } from "../../components/ui/Badge";
import { Button } from "../../components/ui/Button";
import { ErrorAlert } from "../../components/ui/ErrorAlert";
import { CardGridSkeleton, ListSkeleton } from "../../components/ui/Skeleton";
import { formatCurrency } from "../../utils/formatCurrency";
import { useAuth } from "../auth/useAuth";
import { useCart } from "../cart/useCart";
import { MenuList } from "./components/MenuList";
import { ReviewList } from "./components/ReviewList";
import { useRestaurantDetail } from "./hooks/useRestaurantDetail";

export function RestaurantDetailPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const { items: cartItems, totalItems, totalAmount, addItem, updateQuantity, setIsDrawerOpen } =
    useCart();

  const [category, setCategory] = useState("");
  const [isVeg, setIsVeg] = useState("all");
  const [reviewPage, setReviewPage] = useState(1);

  const {
    restaurant,
    menuItems,
    reviews,
    reviewTotal,
    reviewTotalPages,
    loading,
    menuLoading,
    error,
  } = useRestaurantDetail(id, { category, isVeg, reviewPage });

  if (loading) {
    return (
      <div className="space-y-6">
        <ListSkeleton count={1} />
        <CardGridSkeleton count={4} colsClass="sm:grid-cols-2" />
      </div>
    );
  }

  if (error || !restaurant) {
    return (
      <div className="space-y-4">
        <Link to="/" className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#F97316] hover:underline">
          <ArrowLeft className="h-4 w-4" /> Back to restaurants
        </Link>
        <ErrorAlert message={error || "Restaurant not found"} />
      </div>
    );
  }

  const canOrder = !user || user.role === "customer";

  return (
    <div className="space-y-8">
      <div>
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 hover:text-[#F97316]"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to kitchens
        </Link>

        <div className="mt-4 rounded-2xl border border-orange-100 bg-white p-6 shadow-sm sm:p-8">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <div className="flex flex-wrap items-center gap-2.5">
                <h1 className="text-2xl font-extrabold text-slate-900 sm:text-3xl">
                  {restaurant.name}
                </h1>
                <Badge variant={restaurant.isOpen ? "success" : "danger"}>
                  {restaurant.isOpen ? "Open Now" : "Closed"}
                </Badge>
              </div>
              <p className="mt-2 flex items-center gap-1.5 text-sm text-slate-500">
                <MapPin className="h-4 w-4 text-[#F97316]" />
                {restaurant.area ? `${restaurant.area}, ` : ""}
                {restaurant.city}
              </p>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {(restaurant.cuisines || []).map((c) => (
                  <Badge key={c} variant="brand">
                    {c}
                  </Badge>
                ))}
              </div>
            </div>

            {canOrder && totalItems > 0 && (
              <Button onClick={() => setIsDrawerOpen(true)}>
                <ShoppingBag className="h-4 w-4" />
                View Cart ({totalItems}) · {formatCurrency(totalAmount)}
              </Button>
            )}
          </div>
        </div>
      </div>

      <MenuList
        items={menuItems}
        loading={menuLoading}
        category={category}
        onCategoryChange={setCategory}
        isVeg={isVeg}
        onIsVegChange={setIsVeg}
        cartItems={cartItems}
        canOrder={canOrder}
        restaurantOpen={restaurant.isOpen !== false}
        onAddItem={(item) => addItem(restaurant, item)}
        onUpdateQty={updateQuantity}
      />

      <ReviewList
        reviews={reviews}
        total={reviewTotal}
        page={reviewPage}
        totalPages={reviewTotalPages}
        onPageChange={setReviewPage}
      />
    </div>
  );
}
