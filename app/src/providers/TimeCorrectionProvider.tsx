import { createContext, useCallback, useEffect, useRef, useState } from "react";

// eslint-disable-next-line react-refresh/only-export-components
export const TimeCorrectionContext = createContext<{
  location: Pick<GeolocationCoordinates, "latitude" | "longitude"> | null;
  requestLocation: () => void;
}>({
  location: null,
  requestLocation: () => {},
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

  const requestLocation = useCallback(() => {
    const id = ++requestId.current.value;
    const fail = (error: unknown) => {
      if (id === requestId.current.value) {
        console.log(error);
        setLocation(null);
      }
    };

    if (!navigator.geolocation) {
      fail(new Error("Geolocation is not supported."));
    } else {
      navigator.geolocation.getCurrentPosition(
        ({ coords: { latitude, longitude } }) => {
          if (id === requestId.current.value) {
            setLocation({ latitude, longitude });
          }
        },
        fail,
        { timeout: 5000, maximumAge: 0 },
      );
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
