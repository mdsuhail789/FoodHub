import { useState } from "react";
import { useOutletContext } from "react-router-dom";
import { Edit2, MapPin, Plus, Store, Trash2 } from "lucide-react";
import { getApiErrorMessage } from "../../api/axios";
import { restaurantApi } from "../../api/restaurant.api";
import { Badge } from "../../components/ui/Badge";
import { Button } from "../../components/ui/Button";
import { Card } from "../../components/ui/Card";
import { EmptyState } from "../../components/ui/EmptyState";
import { ErrorAlert } from "../../components/ui/ErrorAlert";
import { OwnerRestaurantBar } from "./components/OwnerRestaurantBar";
import { RestaurantFormModal } from "./components/RestaurantFormModal";

export function ManageRestaurantsPage() {
  const {
    restaurants,
    selectedId,
    setSelectedId,
    attachRestaurantById,
    registerCreatedRestaurant,
    updateLocalRestaurant,
    removeLocalRestaurant,
  } = useOutletContext();

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [actionError, setActionError] = useState("");

  function handleOpenCreate() {
    setEditing(null);
    setModalOpen(true);
  }

  function handleOpenEdit(restaurant) {
    setEditing(restaurant);
    setModalOpen(true);
  }

  async function handleDelete(restaurant) {
    if (!window.confirm(`Delete "${restaurant.name}" and its entire menu?`)) return;
    setActionError("");
    try {
      await restaurantApi.remove(restaurant._id);
      removeLocalRestaurant(restaurant._id);
    } catch (err) {
      setActionError(getApiErrorMessage(err, "Failed to delete restaurant"));
    }
  }

  function handleSaved(saved, isEdit) {
    if (isEdit) {
      updateLocalRestaurant(saved);
    } else {
      registerCreatedRestaurant(saved);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">My Restaurants</h1>
          <p className="mt-1 text-sm text-slate-500">
            Create, edit, or link your FoodHub restaurants.
          </p>
        </div>
        <Button onClick={handleOpenCreate}>
          <Plus className="h-4 w-4" />
          New Restaurant
        </Button>
      </div>

      <OwnerRestaurantBar
        restaurants={restaurants}
        selectedId={selectedId}
        onSelect={setSelectedId}
        onAttachById={attachRestaurantById}
      />

      <ErrorAlert message={actionError} />

      {restaurants.length === 0 ? (
        <EmptyState
          icon={Store}
          title="No restaurants yet"
          description="Create your first restaurant or link a seeded one using its _id."
          action={<Button onClick={handleOpenCreate}>Create Restaurant</Button>}
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {restaurants.map((r) => (
            <Card key={r._id} className="flex flex-col justify-between p-5">
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="text-lg font-bold text-slate-900">{r.name}</h3>
                    <p className="mt-1 flex items-center gap-1 text-xs text-slate-500">
                      <MapPin className="h-3.5 w-3.5 text-[#F97316]" />
                      {r.area ? `${r.area}, ` : ""}
                      {r.city}
                    </p>
                  </div>
                  <Badge variant={r.isOpen ? "success" : "danger"}>
                    {r.isOpen ? "Open" : "Closed"}
                  </Badge>
                </div>

                <div className="mt-3 flex flex-wrap gap-1.5">
                  {(r.cuisines || []).map((c) => (
                    <Badge key={c} variant="brand">
                      {c}
                    </Badge>
                  ))}
                </div>
                <p className="mt-3 font-mono text-[11px] text-slate-400">ID: {r._id}</p>
              </div>

              <div className="mt-4 flex items-center justify-end gap-2 border-t border-slate-100 pt-3">
                <Button variant="secondary" size="sm" onClick={() => handleOpenEdit(r)}>
                  <Edit2 className="h-3.5 w-3.5" />
                  Edit
                </Button>
                <Button variant="danger" size="sm" onClick={() => handleDelete(r)}>
                  <Trash2 className="h-3.5 w-3.5" />
                  Delete
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}

      <RestaurantFormModal
        open={modalOpen}
        initialRestaurant={editing}
        onClose={() => setModalOpen(false)}
        onSaved={handleSaved}
      />
    </div>
  );
}
