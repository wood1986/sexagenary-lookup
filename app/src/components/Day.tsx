import { type MouseEvent, use, useCallback, useEffect, useState } from "react";
import { Temporal } from "temporal-polyfill";
import { useTheme } from "@mui/material";
import Box from "@mui/material/Box";
import Container from "@mui/material/Container";
import Typography from "@mui/material/Typography";
import { red, blue, green, brown, amber } from "@mui/material/colors";

import {
  earthlyBranches,
  earthlyBranchTimes,
  sexagenaryNums,
} from "../../../common/sexagenary";
import {
  buildGoogleCalendarUrl,
  buildIcsUrl,
  buildOutlookCalendarUrl,
} from "../utils/calendar";
import { type DbCalendarRecord } from "../DbType";
import { flexColCenterSx, flexRowCenterSx, outlinedBoxSx } from "../commonSx";
import { TimeCorrectionContext } from "../providers/TimeCorrectionProvider";
import { CalendarAppContext } from "../providers/CalendarAppProvider";

const heavenlyStemFeatures = new Map([
  ["甲", [true, "木"]],
  ["乙", [false, "木"]],
  ["丙", [true, "火"]],
  ["丁", [false, "火"]],
  ["戊", [true, "土"]],
  ["己", [false, "土"]],
  ["庚", [true, "金"]],
  ["辛", [false, "金"]],
  ["壬", [true, "水"]],
  ["癸", [false, "水"]],
]);

const earthlyBranchFeatures = new Map([
  ["子", [true, "水"]],
  ["丑", [false, "土"]],
  ["寅", [true, "木"]],
  ["卯", [false, "木"]],
  ["辰", [true, "土"]],
  ["巳", [false, "火"]],
  ["午", [true, "火"]],
  ["未", [false, "土"]],
  ["申", [true, "金"]],
  ["酉", [false, "金"]],
  ["戌", [true, "土"]],
  ["亥", [false, "水"]],
]);

const fiveElements: Map<string, Record<string, string>> = new Map([
  ["木", green as Record<string, string>],
  ["火", red as Record<string, string>],
  ["土", brown as Record<string, string>],
  ["金", amber as Record<string, string>],
  ["水", blue as Record<string, string>],
]);

function SexagenaryBox({ value, unit }: { value: string; unit: string }) {
  const sexagenary = value.split("");
  const heavenlyStem = sexagenary[0];
  const earthlyBranch = sexagenary[1];
  const [heavenlyStemType, heavenlyStemElement]: [boolean, string] =
    heavenlyStemFeatures.get(heavenlyStem)! as [boolean, string];
  const [earthlyBranchType, earthlyBranchElement]: [boolean, string] =
    earthlyBranchFeatures.get(earthlyBranch)! as [boolean, string];
  const isDarkTheme = useTheme().palette.mode === "dark";

  return (
    <Box sx={flexColCenterSx}>
      <Typography variant="caption" sx={{ textBox: "trim-both cap text" }}>
        {unit}
      </Typography>
      <Typography
        variant="h5"
        sx={{
          lineHeight: "1em",
          color:
            fiveElements.get(heavenlyStemElement)![
              isDarkTheme ? "A200" : "A700"
            ],
          fontWeight: heavenlyStemType ? "bolder" : "lighter",
        }}
      >
        {heavenlyStem}
      </Typography>
      <Typography
        variant="h5"
        sx={{
          lineHeight: "1em",
          color:
            fiveElements.get(earthlyBranchElement)![
              isDarkTheme ? "A200" : "A700"
            ],
          fontWeight: earthlyBranchType ? "bolder" : "lighter",
        }}
      >
        {earthlyBranch}
      </Typography>
    </Box>
  );
}

function NumberBox({ value, unit }: { value: string | number; unit: string }) {
  return (
    <Box sx={flexRowCenterSx}>
      <Typography
        variant="h5"
        sx={{
          lineHeight: "0.8em",
          fontVariantNumeric: "tabular-nums",
        }}
      >
        {value}
      </Typography>
      <Typography variant="caption">{unit}</Typography>
    </Box>
  );
}

function DayOfWeekDay({
  zonedDateTime,
  children,
}: {
  zonedDateTime: Temporal.ZonedDateTime;
  children?: React.ReactNode;
}) {
  const { day } = zonedDateTime;
  const dayOfWeek = zonedDateTime.toLocaleString("zh-hk", { weekday: "long" });
  return (
    <Box sx={flexColCenterSx}>
      <Typography variant="caption">{dayOfWeek}</Typography>
      <NumberBox unit="日" value={String(day).padStart(2, "\u2007")} />
      {children}
    </Box>
  );
}

export function Day({
  plainDateTime,
  year,
  month,
  day,
  hour,
}: {
  plainDateTime: string;
  year: number;
  month: number;
  day: number;
  hour?: number;
}) {
  const { location, requestLocation } = use(TimeCorrectionContext);
  const { calendarApp } = use(CalendarAppContext);
  const [isRequestingLocation, setIsRequestingLocation] = useState(false);
  const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;
  const plainYearMonth = Temporal.PlainYearMonth.from(
    plainDateTime.substring(0, 7),
  );
  const zonedDateTime = Temporal.ZonedDateTime.from(
    `${plainDateTime}[${timeZone}]`,
  );
  const earthlyBranch =
    hour !== undefined ? earthlyBranches.get(hour % 12)?.toString() : undefined;
  const earthlyBranchTime = earthlyBranch
    ? earthlyBranchTimes.get(earthlyBranch)
    : undefined;
  const interval = earthlyBranchTime
    ? `${earthlyBranchTime[0]}～${earthlyBranchTime[2]}`.replace(/:00/g, "")
    : undefined;
  const href = useCallback(
    (
      location: Pick<GeolocationCoordinates, "latitude" | "longitude"> | null,
    ) => {
      if (hour === undefined) {
        return undefined;
      }
      const labels = { year, month, day, hour };
      if (calendarApp === "google") {
        return buildGoogleCalendarUrl(plainDateTime, labels, location);
      }
      if (calendarApp === "outlook") {
        return buildOutlookCalendarUrl(
          plainDateTime,
          labels,
          location,
          navigator,
        );
      }
      return buildIcsUrl(
        window.location.origin,
        plainDateTime,
        labels,
        location,
      );
    },
    [plainDateTime, year, month, day, hour, calendarApp],
  );
  return (
    <Box
      component={hour !== undefined ? "a" : "div"}
      href={href(location)}
      aria-busy={isRequestingLocation}
      onClick={async (event: MouseEvent<HTMLElement>) => {
        if (hour === undefined) {
          return;
        }
        event.preventDefault();
        if (isRequestingLocation) {
          return;
        }
        setIsRequestingLocation(true);
        const permission = await navigator.permissions
          ?.query({ name: "geolocation" })
          .catch(() => null);
        if (
          permission?.state !== "granted" &&
          !(!permission && location) &&
          !window.confirm("要唔要開啟定位，用真太陽時修正呢個日程嘅時間？")
        ) {
          setIsRequestingLocation(false);
          window.location.assign(href(null)!);
          return;
        }
        await requestLocation().then((location) => {
          setIsRequestingLocation(false);
          if (location) {
            window.location.assign(href(location)!);
          } else {
            window.alert(
              "定位權限被拒絕或未能取得位置。請檢查定位權限後再試。",
            );
          }
        });
      }}
      sx={{
        ...flexRowCenterSx,
        gap: 1.8,
        userSelect: "none",
        color: "inherit",
        textDecoration: "none",
        "&:hover": { opacity: 0.7 },
        ...(hour !== undefined && {
          cursor: "pointer",
        }),
      }}
    >
      <NumberBox value={plainYearMonth.year} unit="年" />
      <NumberBox
        value={String(plainYearMonth.month).padStart(2, "\u2007")}
        unit="月"
      />
      <Box
        sx={{
          ...flexRowCenterSx,
          gap: 2,
        }}
      >
        <DayOfWeekDay zonedDateTime={zonedDateTime}>
          <Typography
            variant="caption"
            sx={{ fontVariantNumeric: "tabular-nums" }}
          >
            {interval || "\u2007"}
          </Typography>
        </DayOfWeekDay>
      </Box>
      <SexagenaryBox unit="年" value={`${sexagenaryNums.get(year)}`} />
      <SexagenaryBox unit="月" value={`${sexagenaryNums.get(month)}`} />
      <SexagenaryBox unit="日" value={`${sexagenaryNums.get(day)}`} />
      {hour !== undefined && (
        <SexagenaryBox unit="時" value={`${sexagenaryNums.get(hour)}`} />
      )}
    </Box>
  );
}

export function Now({
  fetchNow,
  initialNow,
}: {
  fetchNow: () => Promise<DbCalendarRecord>;
  initialNow: Promise<DbCalendarRecord>;
}) {
  const [now, setNow] = useState<DbCalendarRecord>(use(initialNow));
  useEffect(() => {
    const id = setInterval(() => {
      fetchNow().then((record) => {
        setNow(record);
      });
    }, 1000);
    return () => clearInterval(id);
  }, [fetchNow]);

  const [plainDateTime, year, month, day, hour] = now;
  const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;
  const plainYearMonth = Temporal.PlainYearMonth.from(
    plainDateTime.substring(0, 7),
  );
  const zonedDateTime = Temporal.ZonedDateTime.from(
    `${plainDateTime}[${timeZone}]`,
  );

  return (
    <Container sx={{ ...flexColCenterSx, px: 2, pt: 2 }}>
      <Box
        sx={{
          ...flexRowCenterSx,
          ...outlinedBoxSx,
          width: "100%",
          display: "inline-flex",
          gap: 1,
          padding: 2,
        }}
      >
        <NumberBox value={plainYearMonth.year} unit="年" />
        <NumberBox
          value={String(plainYearMonth.month).padStart(2, "\u2007")}
          unit="月"
        />
        <DayOfWeekDay zonedDateTime={zonedDateTime}>
          <Typography
            variant="caption"
            sx={{ fontVariantNumeric: "tabular-nums" }}
          >
            {plainDateTime.split("T")[1]}
          </Typography>
        </DayOfWeekDay>
        <SexagenaryBox unit="年" value={`${sexagenaryNums.get(year)}`} />
        <SexagenaryBox unit="月" value={`${sexagenaryNums.get(month)}`} />
        <SexagenaryBox unit="日" value={`${sexagenaryNums.get(day)}`} />
        <SexagenaryBox unit="時" value={`${sexagenaryNums.get(hour!)}`} />
      </Box>
    </Container>
  );
}
