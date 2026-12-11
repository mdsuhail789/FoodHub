import { useCallback, useEffect, useState } from "react";
import { useOutletContext } from "react-router-dom";
import { Edit2, Plus, Trash2, Utensils } from "lucide-react";
import { getApiErrorMessage } from "../../api/axios";
import { menuApi } from "../../api/menu.api";
import { Badge } from "../../components/ui/Badge";
import { Button } from "../../components/ui/Button";
import { Card } from "../../components/ui/Card";
import { EmptyState } from "../../components/ui/EmptyState";
import { ErrorAlert } from "../../components/ui/ErrorAlert";
import { ListSkeleton } from "../../components/ui/Skeleton";
import { formatCurrency } from "../../utils/formatCurrency";
import { MenuItemFormModal } from "./components/MenuItemFormModal";
import { OwnerRestaurantBar } from "./components/OwnerRestaurantBar";

export function ManageMenuPage() {
  const { restaurants, selectedId, setSelectedId, attachRestaurantById } = useOutletContext();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);

  const loadMenu = useCallback(async () => {
    if (!selectedId) {
      setItems([]);
      return;
    }
    setLoading(true);
    setError("");
    try {
      const data = await menuApi.getByRestaurant(selectedId);
      setItems(data.menuItems || []);
    } catch (err) {
      setError(getApiErrorMessage(err, "Failed to load menu"));
    } finally {
      setLoading(false);
    }
  }, [selectedId]);

  useEffect(() => {
    loadMenu();
  }, [loadMenu]);

  async function handleToggleAvailability(item) {
    try {
      const res = await menuApi.update(selectedId, item._id, {
        isAvailable: !item.isAvailable,
      });
      setItems((prev) => prev.map((m) => (m._id === item._id ? res.menuItem : m)));
    } catch (err) {
      setError(getApiErrorMessage(err, "Failed to update item"));
    }
  }

  async function handleDelete(item) {
    if (!window.confirm(`Delete "${item.name}"?`)) return;
    try {
      await menuApi.remove(selectedId, item._id);
      setItems((prev) => prev.filter((m) => m._id !== item._id));
    } catch (err) {
      setError(getApiErrorMessage(err, "Failed to delete item"));
    }
  }

  function handleSaved(saved, isEdit) {
    setItems((prev) =>
      isEdit ? prev.map((m) => (m._id === saved._id ? saved : m)) : [saved, ...prev]
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">Menu Manager</h1>
          <p className="mt-1 text-sm text-slate-500">
            Add dishes, update prices, and toggle live stock availability.
          </p>
        </div>
        {selectedId && (
          <Button
            onClick={() => {
              setEditingItem(null);
              setModalOpen(true);
            }}
          >
            <Plus className="h-4 w-4" />
            Add Dish
          </Button>
        )}
      </div>

      <OwnerRestaurantBar
        restaurants={restaurants}
        selectedId={selectedId}
        onSelect={setSelectedId}
        onAttachById={attachRestaurantById}
      />

      <ErrorAlert message={error} />

      {!selectedId ? (
        <EmptyState
          icon={Utensils}
          title="Select a restaurant first"
          description="Pick or link one of your restaurants above to manage its menu."
        />
      ) : loading ? (
        <ListSkeleton count={4} />
      ) : items.length === 0 ? (
        <EmptyState
          icon={Utensils}
          title="Menu is empty"
          description="Add your first dish to start receiving customer orders."
        />
      ) : (
        <Card className="overflow-hidden hover:shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-orange-50/50 text-xs font-semibold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-4 py-3">Dish</th>
                  <th className="px-4 py-3">Category</th>
                  <th className="px-4 py-3">Type</th>
                  <th className="px-4 py-3">Price</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {items.map((item) => (
                  <tr key={item._id} className="hover:bg-orange-50/30">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        {item.image?.url ? (
                          <img
                            src={item.image.url}
                            alt={item.name}
                            className="h-10 w-10 shrink-0 rounded-xl border border-orange-100 object-cover"
                          />
                        ) : (
                          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-orange-100 bg-orange-50/70 text-[#F97316]/60">
                            <Utensils className="h-4 w-4" />
                          </div>
                        )}
                        <div>
                          <p className="font-semibold text-slate-900">{item.name}</p>
                          {item.description && (
                            <p className="max-w-xs truncate text-xs text-slate-500">
                              {item.description}
                            </p>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-slate-600">{item.category}</td>
                    <td className="px-4 py-3">
                      <Badge variant={item.isVeg ? "success" : "danger"}>
                        {item.isVeg ? "Veg" : "Non-Veg"}
                      </Badge>
                    </td>
                    <td className="px-4 py-3 font-bold text-slate-900">
                      {formatCurrency(item.price)}
                    </td>
                    <td className="px-4 py-3">
                      <button
                        type="button"
                        onClick={() => handleToggleAvailability(item)}
                        className="cursor-pointer"
                      >
                        <Badge variant={item.isAvailable ? "success" : "danger"}>
                          {item.isAvailable ? "Available" : "Sold Out"}
                        </Badge>
                      </button>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex gap-1.5">
                        <Button
                          variant="secondary"
                          size="sm"
                          onClick={() => {
                            setEditingItem(item);
                            setModalOpen(true);
                          }}
                        >
                          <Edit2 className="h-3.5 w-3.5" />
                        </Button>
                        <Button variant="danger" size="sm" onClick={() => handleDelete(item)}>
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      <MenuItemFormModal
        open={modalOpen}
        restaurantId={selectedId}
        initialItem={editingItem}
        onClose={() => setModalOpen(false)}
        onSaved={handleSaved}
      />
    </div>
  );
}
