import { sexagenaryNums } from "../../../common/sexagenary";
import { Temporal } from "temporal-polyfill";

/**
 * Builds a webcal:// URL to a Cloudflare Function that generates the .ics
 * file server-side, e.g.
 * webcal://domain/2026.03.15.07.00.好日好時-戊子月-乙亥日-丙子時.ics
 * (a single dot-separated path segment: UTC start date/time, then the event
 * title, which the Function also reuses verbatim as the downloaded
 * filename). The minute is always "00" here since this app only ever deals
 * in hour precision, though the Function itself accepts any minute value.
 * webcal:// hands the request straight to the device's default calendar app.
 * `host` (e.g. `window.location.host`) is passed in by the caller since this
 * module is also imported by the Cloudflare Function, where `window` isn't
 * available.
 */
export function buildIcsUrl(
  host: string,
  plainDateTime: string,
  sexagenaryLabels: { year: number; month: number; day: number; hour?: number },
  timeCorrectionMode = 0,
): string {
  const start = determineStart(plainDateTime, timeCorrectionMode);
  const utc = start.toInstant().toZonedDateTimeISO("UTC");
  const pad = (n: number) => String(n).padStart(2, "0");
  const filenameTitle = buildTitle(sexagenaryLabels)
    .replace(/\s*-\s*/g, "-")
    .replace(/\s+/g, "-");

  return `webcal://${host}/${utc.year}.${pad(utc.month)}.${pad(utc.day)}.${pad(utc.hour)}.00.${filenameTitle}.ics`;
}

function determineStart(
  plainDateTime: string,
  timeCorrectionMode: number,
): Temporal.ZonedDateTime {
  const timeZone = Temporal.Now.timeZoneId();

  if (timeCorrectionMode === 1 || timeCorrectionMode === -1) {
    const zonedDateTime = Temporal.ZonedDateTime.from(
      `${plainDateTime}[${timeZone}]`,
    );
    const correctedInstant = zonedDateTime
      .add({ hours: timeCorrectionMode })
      .toInstant();
    return correctedInstant.toZonedDateTimeISO(timeZone);
  }

  if (timeCorrectionMode === 2) {
    const offsetInSeconds = standardOffsetInSeconds(
      Temporal.PlainDateTime.from(plainDateTime).year,
    );
    const startEpochMilliseconds = epochMillisecondsOf(
      plainDateTime,
      offsetInSeconds,
    );
    return Temporal.Instant.fromEpochMilliseconds(
      startEpochMilliseconds,
    ).toZonedDateTimeISO(Temporal.Now.timeZoneId());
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

function standardOffsetInSeconds(year: number): number {
  const timeZone = Temporal.Now.timeZoneId();

  // Get timezone offset in January (winter) and July (summer)
  const january = Temporal.PlainDateTime.from({
    year,
    month: 1,
    day: 1,
  }).toZonedDateTime(timeZone);
  const july = Temporal.PlainDateTime.from({
    year,
    month: 7,
    day: 1,
  }).toZonedDateTime(timeZone);

  // Get the timezone offsets (in nanoseconds)
  const januaryOffset = january.offsetNanoseconds;
  const julyOffset = july.offsetNanoseconds;

  // The standard time offset is the minimum (since DST makes offset more positive)
  return Math.min(januaryOffset, julyOffset) / 1000000000;
}

export function epochMillisecondsOf(
  plainDateTime: string,
  offsetInSeconds: number,
): number {
  const zonedDateTime = Temporal.ZonedDateTime.from(`${plainDateTime}[UTC]`);
  const actualUtcInstant = zonedDateTime
    .toInstant()
    .subtract({ seconds: offsetInSeconds });
  return actualUtcInstant.epochMilliseconds;
}
