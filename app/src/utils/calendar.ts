import { sexagenaryNums } from "../../../common/sexagenary.ts";
import { Temporal } from "temporal-polyfill";
import { getTimes } from "suncalc";

export type SolarLocation = { latitude: number; longitude: number };

export function solarNoonOffsetMinutes(
  location: SolarLocation,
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
 * All calendar actions use this .ics flow. `origin` (e.g.
 * `window.location.origin`) is passed in by the caller to keep this helper
 * independent of browser globals.
 */
export function buildIcsUrl(
  origin: string,
  plainDateTime: string,
  sexagenaryLabels: { year: number; month: number; day: number; hour?: number },
  location: SolarLocation | null = null,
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

function determineStart(
  plainDateTime: string,
  location: SolarLocation | null,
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
