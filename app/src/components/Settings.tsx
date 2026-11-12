import {
  Container,
  ToggleButton,
  ToggleButtonGroup,
  Typography,
  Box,
  Button,
  ButtonBase,
  Alert,
} from "@mui/material";
import LightModeIcon from "@mui/icons-material/LightMode";
import DarkModeIcon from "@mui/icons-material/DarkMode";
import SettingsBrightnessIcon from "@mui/icons-material/SettingsBrightness";
import { useColorScheme } from "@mui/material/styles";
import { use, useEffect, useState } from "react";
import { Temporal } from "temporal-polyfill";
import { flexColCenterSx } from "../commonSx";
import { useLocation, useNavigate } from "react-router";
import { TimeCorrectionContext } from "../providers/TimeCorrectionProvider";
import { solarNoonOffsetMinutes } from "../utils/calendar";

const themeOptions = [
  { value: "light", label: "淺色", icon: <LightModeIcon /> },
  { value: "system", label: "系統", icon: <SettingsBrightnessIcon /> },
  { value: "dark", label: "深色", icon: <DarkModeIcon /> },
] as const;

function SettingBox({
  title,
  body = "",
  borderColor = "grey.800",
  onClick,
  children,
}: {
  title: string;
  body?: string;
  borderColor?: string;
  onClick?: () => void;
  children?: React.ReactNode;
}) {
  return (
    <Box
      component={onClick ? ButtonBase : "div"}
      onClick={onClick}
      sx={{
        ...flexColCenterSx,
        width: "100%",
        gap: 2,
        padding: 2,
        border: 1,
        borderRadius: 4,
        borderColor,
        "&.Mui-focusVisible": {
          outline: "2px solid",
          outlineColor: "primary.main",
          outlineOffset: 2,
        },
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
  const { location: solarLocation, requestLocation } = use(
    TimeCorrectionContext,
  );
  const [now, setNow] = useState(() => Temporal.Now.zonedDateTimeISO());
  useEffect(() => {
    const id = setInterval(
      () => setNow(Temporal.Now.zonedDateTimeISO()),
      60000,
    );
    return () => clearInterval(id);
  }, []);
  const offset = solarLocation
    ? solarNoonOffsetMinutes(solarLocation, now)
    : null;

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
          body="撳呢度取得位置，用真太陽時間修正日程嘅時間"
          borderColor={solarLocation === null ? "secondary.main" : undefined}
          onClick={requestLocation}
        >
          <Box>
            <Alert
              severity={solarLocation === null ? "warning" : "success"}
              role="status"
              sx={{
                width: "100%",
                boxSizing: "border-box",
                display: "grid",
                gridTemplateColumns: "auto auto minmax(0, max-content)",
                columnGap: 1,
                justifyContent: "center",
                alignItems: "center",
                fontVariantNumeric: "tabular-nums",
                "& .MuiAlert-icon": {
                  gridColumn: 1,
                  gridRow: "1 / span 2",
                  marginRight: 0,
                },
                "& .MuiAlert-message": {
                  display: "contents",
                },
              }}
            >
              <Box component="span" sx={{ gridColumn: 2, textAlign: "right" }}>
                現時位置：
              </Box>
              <Box
                component="span"
                sx={{
                  gridColumn: 3,
                  display: "grid",
                  overflowWrap: "anywhere",
                }}
              >
                <Box
                  component="span"
                  aria-hidden="true"
                  sx={{ gridArea: "1 / 1", visibility: "hidden" }}
                >
                  -90.00000, -180.00000
                </Box>
                <Box component="span" sx={{ gridArea: "1 / 1" }}>
                  {solarLocation
                    ? `${solarLocation.latitude.toFixed(5)}, ${solarLocation.longitude.toFixed(5)}`
                    : "\u00a0"}
                </Box>
              </Box>
              <Box component="span" sx={{ gridColumn: 2, textAlign: "right" }}>
                今日修正：
              </Box>
              <Box component="span" sx={{ gridColumn: 3 }}>
                {offset !== null
                  ? `${offset >= 0 ? "+" : ""}${offset} 分鐘`
                  : "\u00a0"}
              </Box>
            </Alert>
          </Box>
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
