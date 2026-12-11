import { useEffect, useState } from "react";
import { getApiErrorMessage } from "../../../api/axios";
import { restaurantApi } from "../../../api/restaurant.api";
import { Button } from "../../../components/ui/Button";
import { ErrorAlert } from "../../../components/ui/ErrorAlert";
import { Input } from "../../../components/ui/Input";
import { Modal } from "../../../components/ui/Modal";
import { Select } from "../../../components/ui/Select";
import { CITIES } from "../../../constants/cities";
import { CUISINES } from "../../../constants/cuisines";

export function RestaurantFormModal({ open, initialRestaurant, onClose, onSaved }) {
  const isEditing = Boolean(initialRestaurant);

  const [name, setName] = useState("");
  const [city, setCity] = useState("Bhopal");
  const [area, setArea] = useState("");
  const [cuisines, setCuisines] = useState(["North Indian"]);
  const [lng, setLng] = useState(77.4126);
  const [lat, setLat] = useState(23.2599);
  const [isOpen, setIsOpen] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!open) return;
    if (initialRestaurant) {
      setName(initialRestaurant.name || "");
      setCity(initialRestaurant.city || "Bhopal");
      setArea(initialRestaurant.area || "");
      setCuisines(initialRestaurant.cuisines || []);
      setLng(initialRestaurant.location?.coordinates?.[0] ?? 77.4126);
      setLat(initialRestaurant.location?.coordinates?.[1] ?? 23.2599);
      setIsOpen(initialRestaurant.isOpen !== false);
    } else {
      setName("");
      setCity("Bhopal");
      setArea("");
      setCuisines(["North Indian"]);
      setLng(77.4126);
      setLat(23.2599);
      setIsOpen(true);
    }
    setError("");
  }, [open, initialRestaurant]);

  function handleCityChange(nextCity) {
    setCity(nextCity);
    const cityMeta = CITIES.find((c) => c.name === nextCity);
    if (cityMeta && !isEditing) {
      setLng(cityMeta.lng);
      setLat(cityMeta.lat);
    }
  }

  function toggleCuisine(item) {
    setCuisines((prev) =>
      prev.includes(item) ? prev.filter((c) => c !== item) : [...prev, item]
    );
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setSubmitting(true);
    setError("");
    const payload = {
      name: name.trim(),
      city,
      area: area.trim(),
      cuisines,
      lng: Number(lng),
      lat: Number(lat),
      isOpen,
    };

    try {
      const res = isEditing
        ? await restaurantApi.update(initialRestaurant._id, payload)
        : await restaurantApi.create(payload);
      onSaved(res.restaurant, isEditing);
      onClose();
    } catch (err) {
      setError(getApiErrorMessage(err, "Failed to save restaurant"));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={isEditing ? "Edit Restaurant" : "Create Restaurant"}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <ErrorAlert message={error} />

        <Input
          label="Restaurant Name"
          placeholder="Spice Junction"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
        />

        <div className="grid grid-cols-2 gap-3">
          <Select label="City" value={city} onChange={(e) => handleCityChange(e.target.value)}>
            {CITIES.map((c) => (
              <option key={c.name} value={c.name}>
                {c.name}
              </option>
            ))}
          </Select>
          <Input
            label="Area / Locality"
            placeholder="MP Nagar"
            value={area}
            onChange={(e) => setArea(e.target.value)}
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <Input
            label="Longitude"
            type="number"
            step="any"
            value={lng}
            onChange={(e) => setLng(e.target.value)}
            required
          />
          <Input
            label="Latitude"
            type="number"
            step="any"
            value={lat}
            onChange={(e) => setLat(e.target.value)}
            required
          />
        </div>

        <div>
          <span className="mb-1.5 block text-sm font-medium text-slate-700">Cuisines</span>
          <div className="flex flex-wrap gap-2">
            {CUISINES.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => toggleCuisine(c)}
                className={`rounded-full border px-3 py-1 text-xs font-medium cursor-pointer ${
                  cuisines.includes(c)
                    ? "border-[#F97316] bg-[#F97316] text-white"
                    : "border-slate-200 bg-white text-slate-700 hover:bg-orange-50"
                }`}
              >
                {c}
              </button>
            ))}
          </div>
        </div>

        <label className="flex items-center gap-2 text-sm font-medium text-slate-700">
          <input
            type="checkbox"
            checked={isOpen}
            onChange={(e) => setIsOpen(e.target.checked)}
            className="h-4 w-4 accent-[#F97316]"
          />
          Currently accepting orders
        </label>

        <div className="flex justify-end gap-2 border-t border-slate-100 pt-4">
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" disabled={submitting}>
            {submitting ? "Saving..." : isEditing ? "Save Changes" : "Create Restaurant"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
