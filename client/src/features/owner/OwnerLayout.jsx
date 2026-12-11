import { Outlet } from "react-router-dom";
import { OwnerSidebar } from "../../components/layout/OwnerSidebar";
import { ErrorAlert } from "../../components/ui/ErrorAlert";
import { ChartGridSkeleton } from "../../components/ui/Skeleton";
import { useOwnerRestaurants } from "./hooks/useOwnerRestaurants";

export function OwnerLayout() {
  const ownerState = useOwnerRestaurants();

  return (
    <div className="flex flex-col gap-6 lg:flex-row">
      <OwnerSidebar />
      <div className="min-w-0 flex-1 space-y-6">
        <ErrorAlert message={ownerState.error} />
        {ownerState.loading ? (
          <ChartGridSkeleton count={4} />
        ) : (
          <Outlet context={ownerState} />
        )}
      </div>
    </div>
  );
}
