import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowRight, Clock, Flame, IceCream, Pizza, Sparkles, Store, Utensils } from "lucide-react";
import { foodApi } from "../../api/food.api";
import { restaurantApi } from "../../api/restaurant.api";
import { Button } from "../../components/ui/Button";
import { EmptyState } from "../../components/ui/EmptyState";
import { ErrorAlert } from "../../components/ui/ErrorAlert";
import { Pagination } from "../../components/ui/Pagination";
import { CardGridSkeleton } from "../../components/ui/Skeleton";
import { useGeolocation } from "../../hooks/useGeolocation";
import { usePagination } from "../../hooks/usePagination";
import { formatCurrency } from "../../utils/formatCurrency";
import { useAuth } from "../auth/useAuth";
import { useCart } from "../cart/useCart";
import { RestaurantCard } from "./components/RestaurantCard";
import { SearchFilters } from "./components/SearchFilters";
import { useRestaurants } from "./hooks/useRestaurants";

const CATEGORIES = [
  { label: "North Indian", value: "North Indian", icon: Flame },
  { label: "Pizza", value: "Pizza", icon: Pizza },
  { label: "Biryani", value: "Biryani", icon: Utensils },
  { label: "Desserts", value: "Desserts", icon: IceCream },
  { label: "South Indian", value: "South Indian", icon: Sparkles },
];

const POPULAR_SHOWCASE = [
  {
    key: "burger",
    fallbackTitle: "Classic Cheese Burger",
    searchQuery: "Paneer Tikka",
    fallbackPrice: 240,
    bgColor: "bg-orange-100",
    image: "/images/dish-burger.jpg",
  },
  {
    key: "pizza",
    fallbackTitle: "Margherita Pizza",
    searchQuery: "Margherita Pizza",
    fallbackPrice: 199,
    bgColor: "bg-red-100",
    image: "/images/dish-pizza.jpg",
  },
  {
    key: "biryani",
    fallbackTitle: "Chicken Biryani",
    searchQuery: "Chicken Dum Biryani",
    fallbackPrice: 280,
    bgColor: "bg-amber-100",
    image: "/images/dish-biryani.jpg",
  },
];

export function HomePage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { addItem, setIsDrawerOpen } = useCart();

  const { page, limit, setPage, resetPage } = usePagination(1, 9);
  const [searchText, setSearchText] = useState("");
  const [city, setCity] = useState("");
  const [cuisine, setCuisine] = useState("");
  const { coords: nearbyCoords, setCoords, loading: geoLoading, error: geoError, requestLocation } =
    useGeolocation();

  const [popularItems, setPopularItems] = useState(() =>
    POPULAR_SHOWCASE.map((card) => ({
      ...card,
      title: card.fallbackTitle,
      price: card.fallbackPrice,
      menuItem: null,
      restaurant: null,
    }))
  );
  const [addingKey, setAddingKey] = useState("");

  useEffect(() => {
    let active = true;
    async function loadPopularDishes() {
      try {
        const res = await foodApi.getFoods({ limit: 3, isAvailable: "true", sort: "newest" });
        const list = res.foods || [];
        if (!active || list.length === 0) return;

        setPopularItems((prev) =>
          prev.map((card, index) => {
            const live = list[index];
            if (!live) return card;
            return {
              ...card,
              title: live.name,
              price: live.price,
              menuItem: live,
            };
          })
        );
      } catch {
        // Keep curated showcase defaults if API is unavailable
      }
    }
    loadPopularDishes();
    return () => {
      active = false;
    };
  }, []);

  const { restaurants, cuisineCounts, total, totalPages, loading, error, stubNotice } =
    useRestaurants({
      page,
      limit,
      city,
      cuisine,
      searchText,
      nearbyCoords,
      radius: 5000,
    });

  function scrollToKitchens() {
    document.getElementById("kitchens")?.scrollIntoView({ behavior: "smooth" });
  }

  function handleCategoryClick(selectedCuisine) {
    setCoords(null);
    setCuisine((prev) => (prev === selectedCuisine ? "" : selectedCuisine));
    resetPage();
    scrollToKitchens();
  }

  async function handlePopularAddToCart(card) {
    if (!card.menuItem) {
      navigate(`/foods?search=${encodeURIComponent(card.title)}`);
      return;
    }

    setAddingKey(card.key);
    try {
      let targetRestaurant = card.restaurant;
      if (!targetRestaurant) {
        const res = await restaurantApi.getById(card.menuItem.restaurant);
        targetRestaurant = res.restaurant;
      }
      addItem(targetRestaurant, card.menuItem);
      setIsDrawerOpen(true);
    } catch {
      navigate(`/restaurants/${card.menuItem.restaurant}`);
    } finally {
      setAddingKey("");
    }
  }

  function handleSearchChange(val) {
    setSearchText(val);
    resetPage();
  }

  function handleCityChange(val) {
    setCity(val);
    resetPage();
  }

  function handleCuisineChange(val) {
    setCuisine(val);
    resetPage();
  }

  return (
    <div className="space-y-12 pb-6 sm:space-y-14">
      {/* Hero Section */}
      <section className="grid grid-cols-1 items-center gap-8 pt-2 lg:grid-cols-12 lg:gap-10 lg:pt-6">
        <div className="space-y-5 lg:col-span-6">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-orange-200 bg-orange-50 px-3.5 py-1.5 text-xs font-semibold text-[#F97316]">
            Fresh. Fast. Delivered hot.
          </span>

          <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 leading-[1.1] sm:text-5xl lg:text-[3.35rem]">
            Your favourite food, at your door
          </h1>

          <p className="max-w-md text-sm leading-relaxed text-slate-600 sm:text-base">
            Burgers, pizza, biryani and desserts from kitchens you love. Order in a few taps and
            pay securely online.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <Button size="lg" onClick={scrollToKitchens}>
              Order Now
            </Button>
            <Link to="/foods">
              <Button variant="secondary" size="lg">
                View Menu
              </Button>
            </Link>
          </div>
        </div>

        <div className="flex justify-center lg:col-span-6 lg:justify-end">
          <div className="relative flex h-68 w-68 items-center justify-center rounded-full border border-orange-100 bg-white p-3.5 shadow-sm transition-shadow duration-200 hover:shadow-lg sm:h-92 sm:w-92">
            <img
              src="/images/hero-feast.jpg"
              alt="Fresh gourmet feast"
              className="h-full w-full rounded-full object-cover"
            />
            <div className="absolute -bottom-2 left-2 flex items-center gap-2 rounded-2xl border border-orange-100 bg-white px-3.5 py-2 text-xs font-bold text-slate-800 shadow-sm sm:left-4">
              <Clock className="h-3.5 w-3.5 text-[#F97316]" />
              25 min delivery
            </div>
            <div className="absolute right-0 top-5 rounded-2xl border border-orange-100 bg-white px-3.5 py-1.5 text-xs font-bold text-slate-800 shadow-sm sm:right-2">
              <span className="text-emerald-600">★</span> 4.8 Rated Kitchens
            </div>
          </div>
        </div>
      </section>

      {/* Browse by Category */}
      <section className="space-y-4">
        <h2 className="text-xl font-extrabold tracking-tight text-slate-900 sm:text-2xl">
          Browse by category
        </h2>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-5">
          {CATEGORIES.map((cat) => {
            const Icon = cat.icon;
            const active = cuisine === cat.value;
            return (
              <button
                key={cat.value}
                type="button"
                onClick={() => handleCategoryClick(cat.value)}
                className={`flex items-center justify-center gap-2 rounded-2xl border px-4 py-4 text-sm font-semibold transition-all duration-200 cursor-pointer ${
                  active
                    ? "border-[#F97316] bg-[#F97316] text-white shadow-sm"
                    : "border-orange-100/80 bg-white text-slate-800 shadow-sm hover:-translate-y-0.5 hover:shadow-lg"
                }`}
              >
                <Icon className={`h-4 w-4 ${active ? "text-white" : "text-[#F97316]"}`} />
                <span>{cat.label}</span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Popular Right Now */}
      <section className="space-y-5">
        <div className="flex items-center justify-between gap-4">
          <h2 className="text-xl font-extrabold tracking-tight text-slate-900 sm:text-2xl">
            Popular right now
          </h2>
          <Link
            to="/foods"
            className="inline-flex items-center gap-1 text-sm font-semibold text-[#F97316] hover:underline"
          >
            Full menu
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
          {popularItems.map((card) => (
            <div
              key={card.key}
              className="group overflow-hidden rounded-2xl border border-orange-100/80 bg-white shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg"
            >
              <div className={`h-48 overflow-hidden ${card.bgColor}`}>
                <img
                  src={card.image}
                  alt={card.title}
                  className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                />
              </div>
              <div className="space-y-3 p-5">
                <div>
                  <h3 className="truncate text-base font-bold text-slate-900">{card.title}</h3>
                  <p className="mt-0.5 text-sm font-semibold text-slate-500">
                    {formatCurrency(card.price)}
                  </p>
                </div>
                {(!user || user.role === "customer") && (
                  <Button
                    size="sm"
                    disabled={addingKey === card.key}
                    onClick={() => handlePopularAddToCart(card)}
                  >
                    {addingKey === card.key ? "Adding..." : "Add to Cart"}
                  </Button>
                )}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Live Kitchen Discovery */}
      <section id="kitchens" className="space-y-5 scroll-mt-24">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2 className="text-xl font-extrabold tracking-tight text-slate-900 sm:text-2xl">
              Explore kitchens near you
            </h2>
            <p className="mt-0.5 text-sm text-slate-500">
              {nearbyCoords
                ? `Showing nearby kitchens within 5 km (${total})`
                : `Showing ${restaurants.length} of ${total.toLocaleString("en-IN")} verified kitchens`}
            </p>
          </div>
          {cuisine && (
            <button
              type="button"
              onClick={() => {
                setCuisine("");
                resetPage();
              }}
              className="text-xs font-semibold text-[#F97316] hover:underline cursor-pointer"
            >
              Clear filter ({cuisine})
            </button>
          )}
        </div>

        <SearchFilters
          searchText={searchText}
          onSearchChange={handleSearchChange}
          city={city}
          onCityChange={handleCityChange}
          cuisine={cuisine}
          onCuisineChange={handleCuisineChange}
          nearbyCoords={nearbyCoords}
          onUseNearby={requestLocation}
          onClearNearby={() => setCoords(null)}
          geoLoading={geoLoading}
          cuisineCounts={cuisineCounts}
        />

        <ErrorAlert message={geoError ? `Location error: ${geoError}` : ""} />

        {stubNotice && (
          <div className="rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
            {stubNotice}
          </div>
        )}

        <ErrorAlert message={error} />

        {loading ? (
          <CardGridSkeleton count={6} />
        ) : restaurants.length === 0 ? (
          <EmptyState
            icon={Store}
            title="No kitchens found"
            description="Try changing your city, cuisine, or search query."
          />
        ) : (
          <>
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {restaurants.map((restaurant) => (
                <RestaurantCard key={restaurant._id} restaurant={restaurant} />
              ))}
            </div>
            <Pagination page={page} totalPages={totalPages} onPageChange={setPage} />
          </>
        )}
      </section>

      {/* Bottom Dark CTA Banner */}
      <section className="flex flex-col items-start justify-between gap-6 rounded-2xl bg-slate-900 px-6 py-8 text-white shadow-sm sm:flex-row sm:items-center sm:px-12 sm:py-10">
        <h2 className="max-w-md text-2xl font-extrabold leading-snug tracking-tight sm:text-3xl">
          Hungry? Your first order is a few taps away.
        </h2>
        <Link to={user ? "/foods" : "/register"} className="shrink-0">
          <Button size="lg">Start Ordering</Button>
        </Link>
      </section>
    </div>
  );
}
