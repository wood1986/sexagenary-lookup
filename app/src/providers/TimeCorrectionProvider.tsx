import { createContext, useCallback, useEffect, useRef, useState } from "react";

// eslint-disable-next-line react-refresh/only-export-components
export const TimeCorrectionContext = createContext<{
  location: Pick<GeolocationCoordinates, "latitude" | "longitude"> | null;
  requestLocation: () => Promise<Pick<
    GeolocationCoordinates,
    "latitude" | "longitude"
  > | null>;
}>({
  location: null,
  requestLocation: async () => null,
});

export function TimeCorrectionContextProvider({
  children,
}: {
  children?: React.ReactNode;
}) {
  const [location, setLocation] = useState<Pick<
    GeolocationCoordinates,
    "latitude" | "longitude"
  > | null>(null);
  const requestId = useRef({ value: 0 });

  const requestLocation = useCallback(async () => {
    const id = ++requestId.current.value;
    try {
      const {
        coords: { latitude, longitude },
      } = await new Promise<GeolocationPosition>((resolve, reject) => {
        if (!navigator.geolocation) {
          reject(new Error("Geolocation is not supported."));
        } else {
          navigator.geolocation.getCurrentPosition(resolve, reject, {
            timeout: 5000,
            maximumAge: 0,
          });
        }
      });
      if (id !== requestId.current.value) {
        return null;
      }
      const location = { latitude, longitude };
      setLocation(location);
      return location;
    } catch (error: unknown) {
      if (id === requestId.current.value) {
        console.log(error);
        setLocation(null);
      }
      return null;
    }
  }, []);

  useEffect(() => {
    const request = requestId.current;
    const id = request.value;
    let active = true;
    if (navigator.permissions && navigator.geolocation) {
      navigator.permissions
        .query({ name: "geolocation" })
        .then((permission) => {
          if (
            active &&
            request.value === id &&
            permission.state === "granted"
          ) {
            requestLocation();
          }
        })
        .catch((error: unknown) => {
          console.log(error);
        });
    }
    return () => {
      active = false;
      request.value++;
    };
  }, [requestLocation]);

  return (
    <TimeCorrectionContext.Provider
      value={{
        location,
        requestLocation,
      }}
    >
      {children}
    </TimeCorrectionContext.Provider>
  );
}
