import {
  createTheme,
  StyledEngineProvider,
  ThemeProvider,
} from "@mui/material";
import Container from "@mui/material/Container";
import CssBaseline from "@mui/material/CssBaseline";
import Tab from "@mui/material/Tab";
import Tabs from "@mui/material/Tabs";
import DateRangeIcon from "@mui/icons-material/DateRange";
import SettingsIcon from "@mui/icons-material/Settings";
import Badge from "@mui/material/Badge";
import { Activity, useContext, useEffect, useMemo } from "react";
import { createRoot } from "react-dom/client";
import {
  BrowserRouter,
  Link,
  Route,
  Routes,
  useLocation,
  useSearchParams,
} from "react-router";
import { Result } from "./components/Result";
import { Settings } from "./components/Settings";
import { DbWorkerProvider } from "./providers/DbWorkerProvider";
import { toFilter } from "./filterOptions";
import {
  TimeCorrectionContext,
  TimeCorrectionContextProvider,
} from "./providers/TimeCorrectionProvider";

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

const tabs = [
  {
    icon: <DateRangeIcon />,
    path: "/",
    label: "",
    search: (searchParams: URLSearchParams) => {
      const nextSearchParams = new URLSearchParams(searchParams);
      nextSearchParams.delete("q");
      return nextSearchParams.toString();
    },
  },
  {
    icon: <SettingsIcon />,
    path: "/settings",
    label: "",
    search: () => "",
  },
] as const;

// eslint-disable-next-line react-refresh/only-export-components
function App() {
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const { location: solarLocation } = useContext(TimeCorrectionContext);
  const tabIndex = useMemo(() => {
    const idx = tabs.findIndex((t) => t.path === location.pathname);
    return idx >= 0 ? idx : 0;
  }, [location.pathname]);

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
            maxWidth: "440px",
            minWidth: "375px",
          }}
        >
          <Routes>
            {tabs.map((t) => (
              <Route key={t.path} path={t.path} element={null} />
            ))}
          </Routes>
          <DbWorkerProvider url="/calendar.json">
            <Activity mode={tabIndex === 0 ? "visible" : "hidden"}>
              <Result key={searchParams.get("q")} />
            </Activity>
          </DbWorkerProvider>
          <Activity mode={tabIndex === 1 ? "visible" : "hidden"}>
            <Settings />
          </Activity>
          <Activity mode={tabIndex === 1 ? "hidden" : "visible"}>
            <Container
              sx={{
                borderTop: 1,
                borderColor: "divider",
                position: "sticky",
                bottom: 0,
                backdropFilter: "blur(20px)",
              }}
            >
              <Tabs value={tabIndex} centered>
                {tabs.map((t) => (
                  <Tab
                    label={t.label}
                    key={t.path}
                    icon={
                      t.path === "/settings" ? (
                        <Badge
                          color="secondary"
                          variant="dot"
                          invisible={solarLocation !== null}
                        >
                          {t.icon}
                        </Badge>
                      ) : (
                        t.icon
                      )
                    }
                    to={{
                      pathname: t.path,
                      search: t.search(searchParams),
                    }}
                    state={{ from: location }}
                    component={Link}
                  />
                ))}
              </Tabs>
            </Container>
          </Activity>
        </Container>
      </StyledEngineProvider>
    </ThemeProvider>
  );
}

createRoot(document.getElementById("root")!).render(
  <BrowserRouter>
    <TimeCorrectionContextProvider>
      <App />
    </TimeCorrectionContextProvider>
  </BrowserRouter>,
);
