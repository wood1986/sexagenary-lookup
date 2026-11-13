import { createContext, useState } from "react";

type CalendarApp = "apple" | "google" | "outlook";

const STORAGE_KEY = "defaultCalendarService";

// eslint-disable-next-line react-refresh/only-export-components
export const CalendarAppContext = createContext<{
  calendarApp: CalendarApp;
  setCalendarApp: (app: CalendarApp) => void;
}>({
  calendarApp: "apple",
  setCalendarApp: () => {},
});

export function CalendarAppProvider({
  children,
}: {
  children?: React.ReactNode;
}) {
  const [calendarApp, setApp] = useState<CalendarApp>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved === "google" || saved === "outlook" ? saved : "apple";
    } catch (error) {
      console.error("Failed to read calendar app preference", error);
      return "apple";
    }
  });

  const setCalendarApp = (app: CalendarApp) => {
    setApp(app);
    try {
      localStorage.setItem(STORAGE_KEY, app);
    } catch (error) {
      console.error("Failed to save calendar app preference", error);
    }
  };

  return (
    <CalendarAppContext.Provider value={{ calendarApp, setCalendarApp }}>
      {children}
    </CalendarAppContext.Provider>
  );
}
