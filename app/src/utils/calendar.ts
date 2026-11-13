import { sexagenaryNums } from "../../../common/sexagenary.ts";
import { Temporal } from "temporal-polyfill";
import { getTimes } from "suncalc";

export function solarNoonOffsetMinutes(
  location: Pick<GeolocationCoordinates, "latitude" | "longitude">,
  now = Temporal.Now.zonedDateTimeISO(),
): number {
  const noon = now.with({
    hour: 12,
    minute: 0,
    second: 0,
    millisecond: 0,
    microsecond: 0,
    nanosecond: 0,
  });
  const solarNoon = determineStart(noon.toPlainDateTime().toString(), location);
  return Math.round(
    (solarNoon.epochMilliseconds - noon.epochMilliseconds) / 60000,
  );
}

/**
 * Builds a same-origin URL to a Cloudflare Function that generates the .ics
 * file server-side, e.g.
 * https://domain/2026.03.15.07.00.好日好時-戊子月-乙亥日-丙子時.ics
 * (a single dot-separated path segment: UTC start date/time, then the event
 * title, which the Function also reuses verbatim as the downloaded
 * filename). Solar-time correction is rounded to the nearest minute.
 * Apple Calendar uses this .ics flow. `origin` (e.g.
 * `window.location.origin`) is passed in by the caller to keep this helper
 * independent of browser globals.
 */
export function buildIcsUrl(
  origin: string,
  plainDateTime: string,
  sexagenaryLabels: { year: number; month: number; day: number; hour?: number },
  location: Pick<
    GeolocationCoordinates,
    "latitude" | "longitude"
  > | null = null,
): string {
  const start = determineStart(plainDateTime, location).round({
    smallestUnit: "minute",
    roundingMode: "halfExpand",
  });
  const utc = start.toInstant().toZonedDateTimeISO("UTC");
  const pad = (n: number) => String(n).padStart(2, "0");
  const filenameTitle = buildTitle(sexagenaryLabels)
    .replace(/\s*-\s*/g, "-")
    .replace(/\s+/g, "-");

  return `${origin}/${utc.year}.${pad(utc.month)}.${pad(utc.day)}.${pad(utc.hour)}.${pad(utc.minute)}.${filenameTitle}.ics`;
}

export function buildGoogleCalendarUrl(
  plainDateTime: string,
  sexagenaryLabels: { year: number; month: number; day: number; hour?: number },
  location: Pick<
    GeolocationCoordinates,
    "latitude" | "longitude"
  > | null = null,
): string {
  const start = determineStart(plainDateTime, location).round({
    smallestUnit: "minute",
    roundingMode: "halfExpand",
  });
  const end = start.add({ minutes: 15 });
  const format = (time: Temporal.ZonedDateTime) =>
    time.toInstant().toString({ smallestUnit: "second" }).replace(/[-:]/g, "");
  const params = new URLSearchParams({
    action: "TEMPLATE",
    text: buildTitle(sexagenaryLabels),
    dates: `${format(start)}/${format(end)}`,
  });
  return `https://calendar.google.com/calendar/render?${params}`;
}

export function buildOutlookCalendarUrl(
  plainDateTime: string,
  sexagenaryLabels: { year: number; month: number; day: number; hour?: number },
  location: Pick<GeolocationCoordinates, "latitude" | "longitude"> | null,
  device: { userAgent: string; maxTouchPoints: number },
): string {
  const isMobile =
    /Android|iPhone|iPad|iPod/i.test(device.userAgent) ||
    (/Macintosh/i.test(device.userAgent) && device.maxTouchPoints > 1);
  const start = determineStart(plainDateTime, location).round({
    smallestUnit: "minute",
    roundingMode: "halfExpand",
  });
  const end = start.add({ minutes: 15 });
  if (!isMobile) {
    const params = new URLSearchParams({
      path: "/calendar/action/compose",
      rru: "addevent",
      subject: buildTitle(sexagenaryLabels),
      startdt: start.toInstant().toString({ smallestUnit: "second" }),
      enddt: end.toInstant().toString({ smallestUnit: "second" }),
    });
    return `https://outlook.live.com/calendar/deeplink/compose?${params}`;
  }
  const format = (time: Temporal.ZonedDateTime) =>
    time.toPlainDateTime().toString({ smallestUnit: "second" });
  const params = new URLSearchParams({
    title: buildTitle(sexagenaryLabels),
    start: format(start),
    end: format(end),
  });
  return `ms-outlook://events/new?${params.toString().replace(/\+/g, "%20")}`;
}

function determineStart(
  plainDateTime: string,
  location: Pick<GeolocationCoordinates, "latitude" | "longitude"> | null,
): Temporal.ZonedDateTime {
  const timeZone = Temporal.Now.timeZoneId();
  if (location) {
    const solarTime = Temporal.PlainDateTime.from(plainDateTime);
    // Anchor near mean solar noon so the solar date is correct even at ±180°.
    const meanNoon = solarTime
      .with({ hour: 12, minute: 0, second: 0, millisecond: 0 })
      .toZonedDateTime("UTC")
      .toInstant()
      .subtract({ milliseconds: Math.round(location.longitude * 240000) });
    const { solarNoon } = getTimes(
      new Date(meanNoon.epochMilliseconds),
      location.latitude,
      location.longitude,
    );
    const sinceNoon = solarTime
      .with({ hour: 12, minute: 0, second: 0, millisecond: 0 })
      .until(solarTime)
      .total("milliseconds");
    return Temporal.Instant.fromEpochMilliseconds(solarNoon.getTime())
      .add({ milliseconds: sinceNoon })
      .toZonedDateTimeISO(timeZone);
  }

  return Temporal.ZonedDateTime.from(`${plainDateTime}[${timeZone}]`);
}

function buildTitle(sexagenaryLabels: {
  year: number;
  month: number;
  day: number;
  hour?: number;
}): string {
  const monthLabel =
    sexagenaryNums.get(sexagenaryLabels.month)?.toString() ?? "";
  const dayLabel = sexagenaryNums.get(sexagenaryLabels.day)?.toString() ?? "";
  const hourLabel =
    sexagenaryLabels.hour !== undefined
      ? (sexagenaryNums.get(sexagenaryLabels.hour)?.toString() ?? "")
      : "";
  return `好日${hourLabel ? "好時" : ""} - ${monthLabel}月 ${dayLabel}日 ${hourLabel ? hourLabel + "時" : ""}`.trim();
}
