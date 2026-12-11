import { useEffect, useState } from "react";
import { ImagePlus, X } from "lucide-react";
import { getApiErrorMessage } from "../../../api/axios";
import { menuApi } from "../../../api/menu.api";
import { Button } from "../../../components/ui/Button";
import { ErrorAlert } from "../../../components/ui/ErrorAlert";
import { Input } from "../../../components/ui/Input";
import { Modal } from "../../../components/ui/Modal";
import { Select } from "../../../components/ui/Select";
import { MENU_CATEGORIES } from "../../../constants/cuisines";

const ALLOWED_IMAGE_TYPES = ["image/jpeg", "image/jpg", "image/png", "image/webp"];
const MAX_IMAGE_SIZE_BYTES = 5 * 1024 * 1024;

export function MenuItemFormModal({ open, restaurantId, initialItem, onClose, onSaved }) {
  const isEditing = Boolean(initialItem);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("Main Course");
  const [price, setPrice] = useState("");
  const [isVeg, setIsVeg] = useState(true);
  const [isAvailable, setIsAvailable] = useState(true);
  const [imageFile, setImageFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!open) return;
    if (initialItem) {
      setName(initialItem.name || "");
      setDescription(initialItem.description || "");
      setCategory(initialItem.category || "Main Course");
      setPrice(String(initialItem.price ?? ""));
      setIsVeg(initialItem.isVeg !== false);
      setIsAvailable(initialItem.isAvailable !== false);
      setPreviewUrl(initialItem.image?.url || "");
    } else {
      setName("");
      setDescription("");
      setCategory("Main Course");
      setPrice("");
      setIsVeg(true);
      setIsAvailable(true);
      setPreviewUrl("");
    }
    setImageFile(null);
    setError("");
  }, [open, initialItem]);

  useEffect(() => {
    if (!imageFile) return;
    const objectUrl = URL.createObjectURL(imageFile);
    setPreviewUrl(objectUrl);
    return () => URL.revokeObjectURL(objectUrl);
  }, [imageFile]);

  function handleFileChange(e) {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
      setError("Only JPEG, JPG, PNG, and WEBP images are allowed.");
      e.target.value = "";
      return;
    }
    if (file.size > MAX_IMAGE_SIZE_BYTES) {
      setError("Image file size cannot exceed 5 MB.");
      e.target.value = "";
      return;
    }

    setError("");
    setImageFile(file);
  }

  function handleClearSelectedImage() {
    setImageFile(null);
    setPreviewUrl(initialItem?.image?.url || "");
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setSubmitting(true);
    setError("");

    const formData = new FormData();
    formData.append("name", name.trim());
    formData.append("description", description.trim());
    formData.append("category", category);
    formData.append("price", String(Number(price)));
    formData.append("isVeg", String(isVeg));
    formData.append("isAvailable", String(isAvailable));
    if (imageFile) {
      formData.append("image", imageFile);
    }

    try {
      const res = isEditing
        ? await menuApi.update(restaurantId, initialItem._id, formData)
        : await menuApi.create(restaurantId, formData);
      onSaved(res.menuItem, isEditing);
      onClose();
    } catch (err) {
      setError(getApiErrorMessage(err, "Failed to save menu item"));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Modal open={open} onClose={onClose} title={isEditing ? "Edit Dish" : "Add Menu Item"}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <ErrorAlert message={error} />

        <Input
          label="Dish Name"
          placeholder="Paneer Butter Masala"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
        />

        <label className="block space-y-1.5">
          <span className="block text-sm font-medium text-slate-700">Description</span>
          <textarea
            rows={2}
            maxLength={500}
            placeholder="Rich creamy tomato gravy with soft cottage cheese..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#F97316] focus:outline-none focus:ring-2 focus:ring-[#F97316]/20"
          />
        </label>

        <div className="grid grid-cols-2 gap-3">
          <Select label="Category" value={category} onChange={(e) => setCategory(e.target.value)}>
            {MENU_CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </Select>
          <Input
            label="Price (INR)"
            type="number"
            min="0"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            required
          />
        </div>

        <div className="space-y-2">
          <span className="block text-sm font-medium text-slate-700">
            Dish Image (JPEG, PNG, WEBP · Max 5 MB)
          </span>
          <div className="flex items-center gap-4">
            {previewUrl ? (
              <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-xl border border-orange-100">
                <img src={previewUrl} alt="Preview" className="h-full w-full object-cover" />
                {imageFile && (
                  <button
                    type="button"
                    onClick={handleClearSelectedImage}
                    className="absolute right-1 top-1 rounded-full bg-slate-900/80 p-0.5 text-white cursor-pointer"
                    aria-label="Remove selected image"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            ) : (
              <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-xl border border-dashed border-orange-200 bg-orange-50/50 text-[#F97316]/60">
                <ImagePlus className="h-6 w-6" />
              </div>
            )}

            <label className="flex-1 cursor-pointer rounded-xl border border-dashed border-orange-200 px-4 py-3 text-center text-xs text-slate-600 hover:border-[#F97316] hover:bg-orange-50/40">
              <span className="font-semibold text-[#F97316]">
                {imageFile
                  ? imageFile.name
                  : isEditing && previewUrl
                  ? "Click to replace image"
                  : "Click to upload image"}
              </span>
              <input
                type="file"
                accept="image/jpeg,image/jpg,image/png,image/webp"
                onChange={handleFileChange}
                className="hidden"
              />
            </label>
          </div>
        </div>

        <div className="flex items-center gap-6">
          <label className="flex items-center gap-2 text-sm font-medium text-slate-700">
            <input
              type="checkbox"
              checked={isVeg}
              onChange={(e) => setIsVeg(e.target.checked)}
              className="h-4 w-4 accent-emerald-600"
            />
            Vegetarian
          </label>
          <label className="flex items-center gap-2 text-sm font-medium text-slate-700">
            <input
              type="checkbox"
              checked={isAvailable}
              onChange={(e) => setIsAvailable(e.target.checked)}
              className="h-4 w-4 accent-[#F97316]"
            />
            In Stock
          </label>
        </div>

        <div className="flex justify-end gap-2 border-t border-slate-100 pt-4">
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" disabled={submitting}>
            {submitting ? "Saving..." : isEditing ? "Save Dish" : "Add Dish"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
