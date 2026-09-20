import { createEvent, type EventAttributes } from "ics";

const ICS_PRODUCT_ID = "sexagenary-lookup";

type IcsStart = {
  year: number;
  month: number;
  day: number;
  hour: number;
  minute: number;
};

/**
 * Builds the raw .ics file content for an event starting at `start` (an
 * absolute UTC date/time) with the given `title`.
 */
function buildIcsContent(start: IcsStart, title: string): string {
  const pad = (n: number) => String(n).padStart(2, "0");
  const timestamp = `${start.year}-${pad(start.month)}-${pad(start.day)}T${pad(start.hour)}:${pad(start.minute)}`;

  const event: EventAttributes = {
    title,
    start: [start.year, start.month, start.day, start.hour, start.minute],
    startInputType: "utc",
    startOutputType: "utc",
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
    productId: ICS_PRODUCT_ID,
    uid: `${ICS_PRODUCT_ID}|${timestamp}`,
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

  return value;
}

/**
 * Serves a generated .ics file for a single sexagenary event.
 *
 * Route: /:year.:month.:day.:hour.:minute.:title.ics (a single dot-separated
 * URL segment, e.g. /2026.03.15.07.00.好日好時-戊子月-乙亥日-丙子時.ics)
 *   - year/month/day/hour/minute are the UTC start date/time.
 *   - title is the event title; it is used both as the calendar event title
 *     and as the downloaded filename. The ".ics" suffix is matched literally
 *     by the route and stripped from `context.params.title` automatically.
 */
export const onRequestGet: PagesFunction = async (context) => {
  const {
    year,
    month,
    day,
    hour,
    minute,
    title: rawTitle,
  } = context.params as Record<string, string>;
  const start = {
    year: Number(year),
    month: Number(month),
    day: Number(day),
    hour: Number(hour),
    minute: Number(minute),
  };

  if (
    Object.values(start).some((value) => !Number.isFinite(value)) ||
    !rawTitle
  ) {
    return new Response("Invalid request", { status: 400 });
  }

  const title = decodeURIComponent(rawTitle);

  let icsContent: string;
  try {
    icsContent = buildIcsContent(start, title);
  } catch (error) {
    console.error(error);
    return new Response("Failed to build event", { status: 500 });
  }

  return new Response(icsContent, {
    headers: {
      "Content-Type": "text/calendar; charset=utf-8",
      "Content-Disposition": `attachment; filename*=UTF-8''${encodeURIComponent(title)}.ics`,
      "Cache-Control": "public, max-age=31536000, immutable",
    },
  });
};
