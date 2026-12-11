import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Search, UtensilsCrossed } from "lucide-react";
import { getApiErrorMessage } from "../../api/axios";
import { foodApi } from "../../api/food.api";
import { Badge } from "../../components/ui/Badge";
import { Card } from "../../components/ui/Card";
import { EmptyState } from "../../components/ui/EmptyState";
import { ErrorAlert } from "../../components/ui/ErrorAlert";
import { Pagination } from "../../components/ui/Pagination";
import { CardGridSkeleton } from "../../components/ui/Skeleton";
import { MENU_CATEGORIES } from "../../constants/cuisines";
import { useDebounce } from "../../hooks/useDebounce";
import { usePagination } from "../../hooks/usePagination";
import { formatCurrency } from "../../utils/formatCurrency";

export function FoodsPage() {
  const { page, limit, setPage, resetPage } = usePagination(1, 12);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [isVeg, setIsVeg] = useState("");
  const [isAvailable, setIsAvailable] = useState("true");
  const [sort, setSort] = useState("newest");

  const debouncedSearch = useDebounce(search.trim(), 400);
  const [foods, setFoods] = useState([]);
  const [totalRecords, setTotalRecords] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    async function loadFoods() {
      setLoading(true);
      setError("");
      try {
        const data = await foodApi.getFoods({
          page,
          limit,
          search: debouncedSearch || undefined,
          category: category || undefined,
          minPrice: minPrice !== "" ? minPrice : undefined,
          maxPrice: maxPrice !== "" ? maxPrice : undefined,
          isVeg: isVeg || undefined,
          isAvailable: isAvailable || undefined,
          sort,
        });
        if (active) {
          setFoods(data.foods || []);
          setTotalRecords(data.totalRecords ?? 0);
          setTotalPages(Math.max(1, data.totalPages || 1));
        }
      } catch (err) {
        if (active) setError(getApiErrorMessage(err, "Failed to load dishes"));
      } finally {
        if (active) setLoading(false);
      }
    }
    loadFoods();
    return () => {
      active = false;
    };
  }, [page, limit, debouncedSearch, category, minPrice, maxPrice, isVeg, isAvailable, sort]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900 sm:text-3xl">Explore Dishes</h1>
        <p className="mt-1 text-sm text-slate-500">
          Search, filter by price or category, and sort across {totalRecords.toLocaleString("en-IN")} dishes.
        </p>
      </div>

      <Card className="p-4 hover:shadow-sm sm:p-5">
        <div className="grid grid-cols-1 gap-3 md:grid-cols-12">
          <div className="relative md:col-span-4">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Search dish name (e.g. Biryani, Dosa)..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                resetPage();
              }}
              className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-4 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#F97316] focus:outline-none focus:ring-2 focus:ring-[#F97316]/20"
            />
          </div>

          <div className="md:col-span-2">
            <select
              value={category}
              onChange={(e) => {
                setCategory(e.target.value);
                resetPage();
              }}
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-900 focus:border-[#F97316] focus:outline-none"
            >
              <option value="">All Categories</option>
              {MENU_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-2">
            <select
              value={sort}
              onChange={(e) => {
                setSort(e.target.value);
                resetPage();
              }}
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-900 focus:border-[#F97316] focus:outline-none"
            >
              <option value="newest">Newest</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
              <option value="rating">Top Rated</option>
            </select>
          </div>

          <div className="grid grid-cols-2 gap-2 md:col-span-2">
            <input
              type="number"
              min="0"
              placeholder="Min ₹"
              value={minPrice}
              onChange={(e) => {
                setMinPrice(e.target.value);
                resetPage();
              }}
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-900 focus:border-[#F97316] focus:outline-none"
            />
            <input
              type="number"
              min="0"
              placeholder="Max ₹"
              value={maxPrice}
              onChange={(e) => {
                setMaxPrice(e.target.value);
                resetPage();
              }}
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-900 focus:border-[#F97316] focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-2 md:col-span-2">
            <select
              value={isVeg}
              onChange={(e) => {
                setIsVeg(e.target.value);
                resetPage();
              }}
              className="w-full rounded-xl border border-slate-200 bg-white px-2.5 py-2.5 text-sm text-slate-900 focus:border-[#F97316] focus:outline-none"
            >
              <option value="">All Diet</option>
              <option value="true">Veg</option>
              <option value="false">Non-Veg</option>
            </select>
            <select
              value={isAvailable}
              onChange={(e) => {
                setIsAvailable(e.target.value);
                resetPage();
              }}
              className="w-full rounded-xl border border-slate-200 bg-white px-2.5 py-2.5 text-sm text-slate-900 focus:border-[#F97316] focus:outline-none"
            >
              <option value="true">In Stock</option>
              <option value="">All Stock</option>
              <option value="false">Sold Out</option>
            </select>
          </div>
        </div>
      </Card>

      <ErrorAlert message={error} />

      {loading ? (
        <CardGridSkeleton count={6} />
      ) : foods.length === 0 ? (
        <EmptyState
          icon={UtensilsCrossed}
          title="No dishes found"
          description="Try adjusting your search or price filters."
        />
      ) : (
        <>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {foods.map((food) => (
              <Link
                key={food._id}
                to={`/restaurants/${food.restaurant}`}
                className="group block"
              >
                <Card className="flex h-full items-center justify-between gap-4 p-4 transition-all duration-200 group-hover:-translate-y-0.5">
                  <div className="flex min-w-0 flex-1 items-center gap-3.5">
                    {food.image?.url ? (
                      <img
                        src={food.image.url}
                        alt={food.name}
                        className="h-16 w-16 shrink-0 rounded-xl border border-orange-100 object-cover"
                      />
                    ) : (
                      <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-xl border border-orange-100 bg-orange-50/70 text-[#F97316]/60">
                        <UtensilsCrossed className="h-5 w-5" />
                      </div>
                    )}

                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="flex items-center gap-2">
                        <span
                          className={`inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-xs border ${
                            food.isVeg ? "border-emerald-600" : "border-red-600"
                          }`}
                        >
                          <span
                            className={`h-2 w-2 rounded-full ${
                              food.isVeg ? "bg-emerald-600" : "bg-red-600"
                            }`}
                          />
                        </span>
                        <h3 className="truncate font-bold text-slate-900 group-hover:text-[#F97316]">
                          {food.name}
                        </h3>
                      </div>
                      <p className="text-xs text-slate-500">{food.category || "Other"}</p>
                      <div className="flex items-center gap-2 pt-0.5">
                        <span className="text-sm font-extrabold text-slate-900">
                          {formatCurrency(food.price)}
                        </span>
                        <Badge variant={food.isAvailable ? "success" : "danger"}>
                          {food.isAvailable ? "Available" : "Sold out"}
                        </Badge>
                      </div>
                    </div>
                  </div>
                </Card>
              </Link>
            ))}
          </div>
          <Pagination page={page} totalPages={totalPages} onPageChange={setPage} />
        </>
      )}
    </div>
  );
}
