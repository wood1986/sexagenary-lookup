import { createContext, useReducer } from "react";

type State = { mode: number; lastModifiedAt: number };
type Action = { type: "SET"; mode: number };

const TIME_CORRECTION_MODE_KEY = "timeCorrectionMode";
const LAST_MODIFIED_OF_TIME_CORRECTION_MODE_KEY =
  "lastModifiedOfTimeCorrectionMode";

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case "SET": {
      const now = Date.now();
      localStorage.setItem(TIME_CORRECTION_MODE_KEY, String(action.mode));
      localStorage.setItem(
        LAST_MODIFIED_OF_TIME_CORRECTION_MODE_KEY,
        String(now),
      );
      return { mode: action.mode, lastModifiedAt: now };
    }
    default:
      return state;
  }
}

// eslint-disable-next-line react-refresh/only-export-components
export const TimeCorrectionContext = createContext<{
  mode: number;
  isCheckingRequired: () => boolean;
  setMode: (mode: number) => void;
}>({
  mode: Number(localStorage.getItem(TIME_CORRECTION_MODE_KEY)) || 0,
  isCheckingRequired: () => true,
  setMode: () => {},
});

export function TimeCorrectionContextProvider({
  children,
}: {
  children?: React.ReactNode;
}) {
  const [state, dispatch] = useReducer(reducer, {
    mode: Number(localStorage.getItem(TIME_CORRECTION_MODE_KEY)) || 0,
    lastModifiedAt:
      Number(localStorage.getItem(LAST_MODIFIED_OF_TIME_CORRECTION_MODE_KEY)) ||
      0,
  });

  return (
    <TimeCorrectionContext.Provider
      value={{
        mode: state.mode,
        isCheckingRequired: () =>
          Date.now() - state.lastModifiedAt > 90 * 24 * 60 * 60 * 1000,
        setMode: (mode: number) => dispatch({ type: "SET", mode }),
      }}
    >
      {children}
    </TimeCorrectionContext.Provider>
  );
}
