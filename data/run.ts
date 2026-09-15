import "fake-indexeddb/auto";
import {
  lookup,
  type SexagenaryCalendar,
} from "../app/src/utils/sexagenary.ts";
import calendar from "../app/public/calendar.json" with { type: "json" };
import { sexagenaryNums } from "../common/sexagenary.ts";

const { byDays, byDaysHours, byPlainDateTime } = await lookup(
  calendar as SexagenaryCalendar,
);
(await byDaysHours(new Set([11]), new Set([12]))).forEach((date) => {
  const [plainDateTime, year, month, day, hour] = date;
  console.log(
    `${plainDateTime} ${sexagenaryNums.get(year)}=${year} ${sexagenaryNums.get(month)}=${month} ${sexagenaryNums.get(day)}=${day} ${sexagenaryNums.get(hour)}=${hour}`,
  );
});
(await byDays(new Set([11]))).forEach((date) => {
  const [plainDateTime, year, month, day, hour] = date;
  console.log(
    `${plainDateTime} ${sexagenaryNums.get(year)}=${year} ${sexagenaryNums.get(month)}=${month} ${sexagenaryNums.get(day)}=${day} ${sexagenaryNums.get(hour)}=${hour}`,
  );
});
const [plainDateTime, year, month, day, hour] = await byPlainDateTime(
  "2026-03-10T23:59:00",
);
console.log(
  `${plainDateTime} ${sexagenaryNums.get(year)}=${year} ${sexagenaryNums.get(month)}=${month} ${sexagenaryNums.get(day)}=${day} ${sexagenaryNums.get(hour!)}=${hour}`,
);
