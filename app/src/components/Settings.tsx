import {
  Container,
  ToggleButton,
  ToggleButtonGroup,
  Typography,
  Box,
  Button,
} from "@mui/material";
import LightModeIcon from "@mui/icons-material/LightMode";
import DarkModeIcon from "@mui/icons-material/DarkMode";
import SettingsBrightnessIcon from "@mui/icons-material/SettingsBrightness";
import { useColorScheme } from "@mui/material/styles";
import { use, useState } from "react";
import { flexColCenterSx } from "../commonSx";
import { useLocation, useNavigate } from "react-router";
import { TimeCorrectionContext } from "../providers/TimeCorrectionProvider";

type CalendarApp = "outlook" | "google" | "apple";

export const DEFAULT_CALENDAR_SERVICE_KEY = "defaultCalendarService";

const calendarApps: { value: CalendarApp; icon: string }[] = [
  { value: "outlook", icon: "/microsoft.webp" },
  { value: "google", icon: "/google.webp" },
  { value: "apple", icon: "/apple.webp" },
];

const themeOptions = [
  { value: "light", label: "淺色", icon: <LightModeIcon /> },
  { value: "system", label: "系統", icon: <SettingsBrightnessIcon /> },
  { value: "dark", label: "深色", icon: <DarkModeIcon /> },
] as const;

// eslint-disable-next-line react-refresh/only-export-components
export const timeCorrectionOptions = [
  {
    value: 0,
    label: "唔使！唔好攪！(預設)",
    description:
      "例子：您身處香港，香港冇分夏令同冬令，而香港一直用冬令(標準)時間，所以唔需要修正。",
  },
  {
    value: 1,
    label: "有理冇理 ＋1:00:00",
    description:
      "例子：您身處加拿大BC省，想喺 2026-12-01 15:00 加個行程，而BC省於 2026-03-08 永久採用夏令時間，最後日程時間會用 2026-12-01 16:00。",
  },
  {
    value: 2,
    label: "只係夏令時間嘅時候 ＋1:00:00",
    description:
      "例子：您身處美國西雅圖，想喺 2026-06-01 15:00 加個行程，而呢個地方當日正屬於夏令時間，最後日程時間會用 2026-06-01 16:00。",
  },
] as const;

function SettingBox({
  title,
  body = "",
  borderColor = "grey.800",
  children,
}: {
  title: string;
  body?: string;
  borderColor?: string;
  children?: React.ReactNode;
}) {
  return (
    <Box
      sx={{
        ...flexColCenterSx,
        width: "100%",
        gap: 2,
        padding: 2,
        border: 1,
        borderRadius: 4,
        borderColor,
      }}
    >
      <Typography variant="h6" sx={{ textBoxTrim: "trim-both" }}>
        {title}
      </Typography>
      {body && (
        <Typography variant="body2" sx={{ textBoxTrim: "trim-both" }}>
          {body}
        </Typography>
      )}
      {children}
    </Box>
  );
}

export function Settings() {
  const navigate = useNavigate();
  const location = useLocation();

  const { mode, setMode } = useColorScheme();
  const [calendarApp, setCalendarApp] = useState<CalendarApp>(
    () =>
      (localStorage.getItem(DEFAULT_CALENDAR_SERVICE_KEY) as CalendarApp) ||
      "apple",
  );
  const {
    mode: timeCorrectionMode,
    isCheckingRequired,
    setMode: setTimeCorrectionMode,
  } = use(TimeCorrectionContext);

  return (
    <Container component="main" sx={{ ...flexColCenterSx, flex: 1 }}>
      <Container
        sx={{
          ...flexColCenterSx,
          gap: 2,
          flex: 1,
          overflow: "auto",
          padding: 2,
        }}
      >
        <SettingBox
          title="時間修正"
          body="用於加入日程嘅時間是否需要修正。用家需要睇番您身處地方嘅時區嚟選擇。"
          borderColor={isCheckingRequired() ? "secondary.main" : undefined}
        >
          <ToggleButtonGroup
            value={timeCorrectionMode}
            exclusive
            orientation="vertical"
          >
            {timeCorrectionOptions.map((option) => (
              <ToggleButton
                key={option.value}
                value={option.value}
                onClick={(_, value) => {
                  setTimeCorrectionMode(value);
                }}
                sx={{
                  flexDirection: "column",
                  alignItems: "flex-start",
                  textAlign: "left",
                  textTransform: "none",
                }}
              >
                <Typography variant="h6">{option.label}</Typography>
                <Typography variant="caption">{option.description}</Typography>
              </ToggleButton>
            ))}
          </ToggleButtonGroup>
        </SettingBox>
        <SettingBox title="用開咩日程App">
          <ToggleButtonGroup value={calendarApp} exclusive>
            {calendarApps.map((c) => (
              <ToggleButton
                key={c.value}
                value={c.value}
                sx={{ px: 2 }}
                onClick={(_, value) => {
                  setCalendarApp(value);
                  localStorage.setItem(DEFAULT_CALENDAR_SERVICE_KEY, value);
                }}
              >
                <img src={c.icon} alt={c.value} width={24} height={24} />
              </ToggleButton>
            ))}
          </ToggleButtonGroup>
        </SettingBox>
        <SettingBox title="想點睇">
          <ToggleButtonGroup value={mode} exclusive>
            {themeOptions.map((m) => (
              <ToggleButton
                key={m.value}
                value={m.value}
                sx={{ gap: 0.5, px: 2 }}
                onClick={(_, value) => {
                  setMode(value);
                }}
              >
                {m.icon}
                <Typography variant="caption">{m.label}</Typography>
              </ToggleButton>
            ))}
          </ToggleButtonGroup>
        </SettingBox>
      </Container>
      <Container
        sx={{
          display: "inline-flex",
          justifyContent: "center",
          position: "sticky",
          bottom: 0,
          padding: 2,
          borderTop: 1,
          borderColor: "divider",
          backdropFilter: "blur(20px)",
        }}
      >
        <Button
          sx={{ width: "100%" }}
          variant="contained"
          onClick={() => {
            if (location.state?.from) {
              navigate(-1);
              return;
            }
            navigate("/");
          }}
        >
          離開
        </Button>
      </Container>
    </Container>
  );
}
