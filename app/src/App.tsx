import {
  createTheme,
  StyledEngineProvider,
  ThemeProvider,
} from "@mui/material";
import Container from "@mui/material/Container";
import CssBaseline from "@mui/material/CssBaseline";
import { useEffect } from "react";
import { createRoot } from "react-dom/client";
import {
  BrowserRouter,
  Navigate,
  Route,
  Routes,
  useLocation,
  useSearchParams,
} from "react-router";
import { Result } from "./components/Result";
import { DbWorkerProvider } from "./providers/DbWorkerProvider";
import { toFilter } from "./filterOptions";
import { TimeCorrectionContextProvider } from "./providers/TimeCorrectionProvider";
import { CalendarAppProvider } from "./providers/CalendarAppProvider";

const theme = createTheme({
  colorSchemes: {
    light: true,
    dark: true,
  },
  typography: {
    fontFamily: "system-ui",
  },
  components: {
    MuiContainer: {
      defaultProps: {
        disableGutters: true,
      },
    },
  },
});

// eslint-disable-next-line react-refresh/only-export-components
function App() {
  const location = useLocation();
  const [searchParams] = useSearchParams();

  useEffect(() => {
    if (location.pathname === "/") {
      const q = searchParams.get("q");
      const fs = searchParams.getAll("f");
      document.title = "天干地支";
      if (q === "f") {
        document.title = `${document.title}（${fs.join("｜").replaceAll("*", "＊")}）`;
      } else if ((toFilter(q)?.days?.length || 0) > 0) {
        document.title = `${document.title}（${q?.replaceAll("*", "＊")}）`;
      } else if (fs.length > 0) {
        document.title = `${document.title}・${fs.join("｜").replaceAll("*", "＊")}`;
      }
    }
  }, [location.pathname, searchParams]);

  return (
    <ThemeProvider theme={theme} defaultMode="system">
      <CssBaseline enableColorScheme />
      <StyledEngineProvider injectFirst>
        <Container
          sx={{
            display: "flex",
            flexDirection: "column",
            minHeight: "100dvh",
            paddingTop: "env(safe-area-inset-top, 0px)",
            maxWidth: "440px",
            minWidth: "375px",
          }}
        >
          <Routes>
            <Route
              path="/"
              element={
                <DbWorkerProvider url="/calendar.json">
                  <Result key={searchParams.get("q")} />
                </DbWorkerProvider>
              }
            />
            <Route
              path="/settings"
              element={
                <Navigate
                  to={{ pathname: "/", search: location.search }}
                  replace
                />
              }
            />
          </Routes>
        </Container>
      </StyledEngineProvider>
    </ThemeProvider>
  );
}

createRoot(document.getElementById("root")!).render(
  <BrowserRouter>
    <TimeCorrectionContextProvider>
      <CalendarAppProvider>
        <App />
      </CalendarAppProvider>
    </TimeCorrectionContextProvider>
  </BrowserRouter>,
);
