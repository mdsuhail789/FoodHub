import { createContext, useCallback, useMemo, useState } from "react";

export const CartContext = createContext(null);

export function CartProvider({ children }) {
  const [restaurant, setRestaurant] = useState(null);
  const [items, setItems] = useState([]);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  const addItem = useCallback(
    (targetRestaurant, menuItem) => {
      // Single-restaurant cart rule matching POST /api/orders
      if (restaurant && restaurant._id !== targetRestaurant._id && items.length > 0) {
        const shouldSwitch = window.confirm(
          `Your cart has items from "${restaurant.name}". Replace cart with items from "${targetRestaurant.name}"?`
        );
        if (!shouldSwitch) return;
        setRestaurant(targetRestaurant);
        setItems([{ menuItem, quantity: 1 }]);
        return;
      }

      if (!restaurant) {
        setRestaurant(targetRestaurant);
      }

      setItems((prev) => {
        const existing = prev.find((entry) => entry.menuItem._id === menuItem._id);
        if (existing) {
          return prev.map((entry) =>
            entry.menuItem._id === menuItem._id
              ? { ...entry, quantity: Math.min(20, entry.quantity + 1) }
              : entry
          );
        }
        return [...prev, { menuItem, quantity: 1 }];
      });
    },
    [restaurant, items.length]
  );

  const updateQuantity = useCallback((menuItemId, delta) => {
    setItems((prev) => {
      const updated = prev
        .map((entry) =>
          entry.menuItem._id === menuItemId
            ? { ...entry, quantity: Math.min(20, entry.quantity + delta) }
            : entry
        )
        .filter((entry) => entry.quantity > 0);
      if (updated.length === 0) {
        setRestaurant(null);
      }
      return updated;
    });
  }, []);

  const clearCart = useCallback(() => {
    setItems([]);
    setRestaurant(null);
  }, []);

  const totalItems = useMemo(
    () => items.reduce((sum, entry) => sum + entry.quantity, 0),
    [items]
  );

  const totalAmount = useMemo(
    () => items.reduce((sum, entry) => sum + entry.menuItem.price * entry.quantity, 0),
    [items]
  );

  const value = useMemo(
    () => ({
      restaurant,
      items,
      totalItems,
      totalAmount,
      isDrawerOpen,
      setIsDrawerOpen,
      addItem,
      updateQuantity,
      clearCart,
    }),
    [restaurant, items, totalItems, totalAmount, isDrawerOpen, addItem, updateQuantity, clearCart]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}
