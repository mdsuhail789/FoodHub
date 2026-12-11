import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Minus, Plus, ShoppingBag, Trash2, X } from "lucide-react";
import { Button } from "../../components/ui/Button";
import { formatCurrency } from "../../utils/formatCurrency";
import { useAuth } from "../auth/useAuth";
import { CheckoutModal } from "./CheckoutModal";
import { useCart } from "./useCart";

export function CartDrawer() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const {
    restaurant,
    items,
    totalAmount,
    isDrawerOpen,
    setIsDrawerOpen,
    updateQuantity,
    clearCart,
  } = useCart();
  const [checkoutOpen, setCheckoutOpen] = useState(false);

  if (!isDrawerOpen) return null;

  function handleCheckoutClick() {
    if (!user) {
      setIsDrawerOpen(false);
      navigate("/login");
      return;
    }
    setCheckoutOpen(true);
  }

  return (
    <>
      <div className="fixed inset-0 z-50 flex justify-end bg-slate-900/50 backdrop-blur-xs">
        <div className="flex h-full w-full max-w-md flex-col bg-[#FFFBF5] shadow-2xl">
          <div className="flex items-center justify-between border-b border-orange-100 bg-white px-5 py-4">
            <div className="flex items-center gap-2">
              <ShoppingBag className="h-5 w-5 text-[#F97316]" />
              <h2 className="text-lg font-bold text-slate-900">Your Cart</h2>
            </div>
            <button
              type="button"
              onClick={() => setIsDrawerOpen(false)}
              className="rounded-xl p-1.5 text-slate-400 hover:bg-orange-50 hover:text-[#F97316] cursor-pointer"
              aria-label="Close cart"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-5">
            {items.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-orange-200 bg-white py-14 text-center shadow-sm">
                <ShoppingBag className="mx-auto h-10 w-10 text-orange-300" />
                <p className="mt-3 font-bold text-slate-900">Your cart is empty</p>
                <p className="mt-1 text-sm text-slate-500">
                  Add delicious dishes from any restaurant menu.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {restaurant && (
                  <div className="flex items-center justify-between rounded-2xl border border-orange-100 bg-white px-4 py-3 shadow-sm">
                    <div>
                      <p className="text-xs font-medium text-slate-500">Ordering from</p>
                      <p className="font-bold text-slate-900">{restaurant.name}</p>
                    </div>
                    <button
                      type="button"
                      onClick={clearCart}
                      className="inline-flex items-center gap-1 rounded-xl px-2.5 py-1 text-xs font-semibold text-red-600 hover:bg-red-50 cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Clear
                    </button>
                  </div>
                )}

                <div className="divide-y divide-slate-100 rounded-2xl border border-orange-100 bg-white px-4 shadow-sm">
                  {items.map(({ menuItem, quantity }) => (
                    <div key={menuItem._id} className="flex items-center justify-between gap-3 py-3.5">
                      <div className="min-w-0 flex-1">
                        <p className="truncate font-semibold text-slate-900">{menuItem.name}</p>
                        <p className="text-xs text-slate-500">
                          {formatCurrency(menuItem.price)} each
                        </p>
                      </div>
                      <div className="inline-flex items-center gap-2 rounded-xl border border-orange-200 bg-orange-50/50 px-2 py-1">
                        <button
                          type="button"
                          onClick={() => updateQuantity(menuItem._id, -1)}
                          className="rounded-lg p-1 text-[#F97316] hover:bg-orange-100 cursor-pointer"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span className="min-w-4 text-center text-sm font-bold text-slate-900">
                          {quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateQuantity(menuItem._id, 1)}
                          disabled={quantity >= 20}
                          className="rounded-lg p-1 text-[#F97316] hover:bg-orange-100 disabled:opacity-40 cursor-pointer"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>
                      <span className="w-16 text-right text-sm font-bold text-slate-900">
                        {formatCurrency(menuItem.price * quantity)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {items.length > 0 && (
            <div className="border-t border-orange-100 bg-white p-5">
              <div className="mb-4 flex items-center justify-between">
                <span className="text-sm font-medium text-slate-500">Total Amount</span>
                <span className="text-xl font-extrabold text-slate-900">
                  {formatCurrency(totalAmount)}
                </span>
              </div>
              <Button className="w-full" size="lg" onClick={handleCheckoutClick}>
                {user ? "Proceed to Checkout" : "Log in to Place Order"}
              </Button>
            </div>
          )}
        </div>
      </div>

      <CheckoutModal open={checkoutOpen} onClose={() => setCheckoutOpen(false)} />
    </>
  );
}
