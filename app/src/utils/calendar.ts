import { createEvent, type EventAttributes } from "ics";
import { sexagenaryNums } from "../../../common/sexagenary";
import { Temporal } from "temporal-polyfill";

export function buildIcsLink(
  plainDateTime: string,
  sexagenaryLabels: { year: number; month: number; day: number; hour?: number },
  timeCorrectionMode = 0,
): { href: string; filename: string } | undefined {
  const start = determineStart(plainDateTime, timeCorrectionMode);
  const title = buildTitle(sexagenaryLabels);
  const filename = `${start.toPlainDateTime().toString({ smallestUnit: "minute" }).replaceAll(":", "_")}.ics`;
  const productId = "sexagenary-lookup";

  const event: EventAttributes = {
    title,
    start: [start.year, start.month, start.day, start.hour, start.minute],
    alarms: [
      {
        action: "display",
        description: "記得要",
        trigger: { minutes: 10, before: true },
      },
      {
        action: "display",
        description: "記得要",
        trigger: { minutes: 1, before: true },
      },
    ],
    duration: { minutes: 15 },
    productId: productId,
    uid: `${productId}|${start.toPlainDateTime().toString({ smallestUnit: "minute" })}`,
  };

  const { error, value } = createEvent(event);

  if (error) {
    throw error;
  }

  if (value === null) {
    throw new Error(
      `createEvent returned undefined value for event: ${JSON.stringify(event)}`,
    );
  }

  const href = "data:text/calendar;charset=utf-8," + encodeURIComponent(value);
  return { href, filename };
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

function toUtcFormat(zdt: Temporal.ZonedDateTime): string {
  const utc = zdt.toInstant().toZonedDateTimeISO("UTC");
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${utc.year}${pad(utc.month)}${pad(utc.day)}T${pad(utc.hour)}${pad(utc.minute)}00Z`;
}

export function buildGoogleCalendarUrl(
  plainDateTime: string,
  sexagenaryLabels: { year: number; month: number; day: number; hour?: number },
  timeCorrectionMode = 0,
): string {
  const start = determineStart(plainDateTime, timeCorrectionMode);
  const end = start.add({ minutes: 15 });
  const title = buildTitle(sexagenaryLabels);
  const dates = `${toUtcFormat(start)}/${toUtcFormat(end)}`;
  const params = new URLSearchParams({
    action: "TEMPLATE",
    text: title,
    dates,
  });
  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

export function buildOutlookCalendarUrl(
  plainDateTime: string,
  sexagenaryLabels: { year: number; month: number; day: number; hour?: number },
  timeCorrectionMode = 0,
): string {
  const start = determineStart(plainDateTime, timeCorrectionMode);
  const end = start.add({ minutes: 15 });
  const title = buildTitle(sexagenaryLabels);
  const fmt = (zdt: Temporal.ZonedDateTime) => zdt.toInstant().toString();
  const params = new URLSearchParams({
    path: "/calendar/action/compose",
    rru: "addevent",
    subject: title,
    startdt: fmt(start),
    enddt: fmt(end),
  });
  return `https://outlook.live.com/calendar/0/action/compose?${params.toString()}`;
}

export function standardOffsetInSeconds(year: number): number {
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
