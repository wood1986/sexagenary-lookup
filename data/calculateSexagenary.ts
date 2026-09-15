import { Temporal } from "temporal-polyfill";
import { calculateSolarTerms, type SolarTerm } from "./calculateSolarTerms.ts";
import { sexagenaryNumsLen } from "../common/sexagenary.ts";

const jSolarTerms = [
  "J12",
  "J01",
  "J02",
  "J03",
  "J04",
  "J05",
  "J06",
  "J07",
  "J08",
  "J09",
  "J10",
  "J11",
];

export function calculateSexagenary(
  base: {
    zonedDateTime: Temporal.ZonedDateTime;
    sexagenaryDate: {
      year: number;
      month: number;
    };
  },
  numOfSexagenaryCycles = 1,
): Array<[string, number, number]> {
  const solorTermsByYears = Array(sexagenaryNumsLen * numOfSexagenaryCycles)
    .fill(0)
    .reduce((map, _, index) => {
      const year = base.zonedDateTime.year + index;
      const solarTerms = calculateSolarTerms(year);
      map.set(year, solarTerms);
      return map;
    }, new Map<number, Map<string, SolarTerm>>());

  const sexagenaryCalendar: Array<[string, number, number]> = [];

  solorTermsByYears.forEach(
    (solarTerms: Map<string, SolarTerm>, year: number) => {
      const j01 = solarTerms.get("J01")!;
      jSolarTerms.forEach((key, index) => {
        const solarTerm = solarTerms.get(key)!;

        const isOnOrAfterJ01 =
          Temporal.ZonedDateTime.compare(solarTerm.datetime, j01.datetime) >= 0;

        const yearSexagenary =
          ((isOnOrAfterJ01 ? 1 : 0) +
            year -
            base.zonedDateTime.year +
            base.sexagenaryDate.year) %
          sexagenaryNumsLen;

        // +1 because month sexagenary changes at the start of each solar term, and J01 is the first solar term of the year
        const monthSexagenary =
          ((year - base.zonedDateTime.year) * 12 +
            (index + 1 + base.sexagenaryDate.month)) %
          sexagenaryNumsLen;

        sexagenaryCalendar.push([
          solarTerm.datetime.toString({
            smallestUnit: "seconds",
            timeZoneName: "never",
            offset: "never",
          }),
          yearSexagenary,
          monthSexagenary,
        ]);
      });
    },
  );

  return sexagenaryCalendar;
}
// calculateSexagenary({
//   zonedDateTime: Temporal.ZonedDateTime.from({
//     timeZone: "+08:00",
//     year: 2026,
//     month: 1,
//     day: 1,
//     hour: 0,
//     minute: 0,
//     second: 0,
//   }),
//   sexagenaryDate: {
//     year: 41, // 乙巳
//     month: 24, // 戊子
//     day: 11, // 乙亥
//   },
// });
