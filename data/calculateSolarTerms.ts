import { Temporal } from "temporal-polyfill";
import { parseTDB } from "./parseTDB.ts";

const { records } = await parseTDB();

const solarTerms = new Map<string, string>([
  ["Z11a", "冬至"],
  ["J12", "小寒"],
  ["Z12", "大寒"],
  ["J01", "立春"],
  ["Z01", "雨水"],
  ["J02", "惊蛰"],
  ["Z02", "春分"],
  ["J03", "清明"],
  ["Z03", "谷雨"],
  ["J04", "立夏"],
  ["Z04", "小满"],
  ["J05", "芒种"],
  ["Z05", "夏至"],
  ["J06", "小暑"],
  ["Z06", "大暑"],
  ["J07", "立秋"],
  ["Z07", "处暑"],
  ["J08", "白露"],
  ["Z08", "秋分"],
  ["J09", "寒露"],
  ["Z09", "霜降"],
  ["J10", "立冬"],
  ["Z10", "小雪"],
  ["J11", "大雪"],
  ["Z11b", "冬至"],
]);

export interface SolarTerm {
  name: string;
  datetime: Temporal.ZonedDateTime;
}

// https://ytliu0.github.io/ChineseCalendar/
// https://github.com/ytliu0/ChineseCalendar/blob/master/docs/sunMoon.pdf

export function calculateSolarTerms(year: number): Map<string, SolarTerm> {
  const record =
    records.get(year) ||
    (() => {
      throw new Error(`No TDB record for year ${year}`);
    })();
  const base = Temporal.PlainDateTime.from({
    year: year - 1,
    month: 12,
    day: 30,
    hour: 16,
  }).toZonedDateTime("+00:00");

  const baseEpochMs = base.epochMilliseconds;
  return [...solarTerms].reduce((map, [key, name]) => {
    const offsetDays = record[key];
    const historyOffsetMs = 32_184 + 10_000 + 27_000; // (TT - TAI) in ms + (TAI - UTC) in ms + leap seconds in ms
    const msInTDB = baseEpochMs + offsetDays * 86_400_000;
    const instant = Temporal.Instant.fromEpochMilliseconds(
      Math.trunc(msInTDB - historyOffsetMs),
    );
    const datetime = instant.toZonedDateTimeISO("+08:00");
    map.set(key, { name, datetime });
    return map;
  }, new Map<string, SolarTerm>());
}
