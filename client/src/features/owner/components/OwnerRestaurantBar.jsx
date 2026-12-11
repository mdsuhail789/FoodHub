import { useState } from "react";
import { Plus, Search } from "lucide-react";
import { Button } from "../../../components/ui/Button";
import { Card } from "../../../components/ui/Card";

export function OwnerRestaurantBar({
  restaurants,
  selectedId,
  onSelect,
  onAttachById,
  onOpenCreate,
}) {
  const [lookupId, setLookupId] = useState("");
  const [lookupError, setLookupError] = useState("");
  const [attaching, setAttaching] = useState(false);

  async function handleAttach(e) {
    e.preventDefault();
    if (!lookupId.trim()) return;
    setLookupError("");
    setAttaching(true);
    try {
      await onAttachById(lookupId);
      setLookupId("");
    } catch (err) {
      setLookupError(err.message || "Could not load restaurant ID");
    } finally {
      setAttaching(false);
    }
  }

  return (
    <Card className="p-4 hover:shadow-sm">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-1 flex-wrap items-center gap-3">
          <div className="min-w-56 flex-1">
            <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-slate-400">
              Active Restaurant
            </label>
            <select
              value={selectedId}
              onChange={(e) => onSelect(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-900 focus:border-[#F97316] focus:outline-none"
            >
              {restaurants.length === 0 && <option value="">No restaurants linked yet</option>}
              {restaurants.map((r) => (
                <option key={r._id} value={r._id}>
                  {r.name} — {r.city} ({r._id.slice(-6)})
                </option>
              ))}
            </select>
          </div>

          <form onSubmit={handleAttach} className="flex flex-1 items-end gap-2">
            <div className="min-w-52 flex-1">
              <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-slate-400">
                Link Seeded Restaurant by _id
              </label>
              <input
                type="text"
                placeholder="Paste Mongo ObjectId..."
                value={lookupId}
                onChange={(e) => setLookupId(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-[#F97316] focus:outline-none"
              />
            </div>
            <Button type="submit" variant="secondary" disabled={attaching}>
              <Search className="h-4 w-4" />
              {attaching ? "Linking..." : "Link"}
            </Button>
          </form>
        </div>

        {onOpenCreate && (
          <div className="lg:self-end">
            <Button onClick={onOpenCreate}>
              <Plus className="h-4 w-4" />
              New Restaurant
            </Button>
          </div>
        )}
      </div>

      {lookupError && <p className="mt-2 text-xs text-red-600">{lookupError}</p>}
    </Card>
  );
}
