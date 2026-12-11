import { useCallback, useState } from "react";

export function useGeolocation() {
  const [coords, setCoords] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const requestLocation = useCallback(() => {
    if (!navigator.geolocation) {
      setError("Geolocation is not supported by your browser.");
      return;
    }

    setLoading(true);
    setError("");
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setCoords({
          lat: Number(position.coords.latitude.toFixed(6)),
          lng: Number(position.coords.longitude.toFixed(6)),
        });
        setLoading(false);
      },
      (err) => {
        setError(err.message || "Unable to fetch your location.");
        setLoading(false);
      },
      { enableHighAccuracy: false, timeout: 8000 }
    );
  }, []);

  return { coords, setCoords, loading, error, requestLocation };
}
