import { Temporal } from "temporal-polyfill";
import { calculateSexagenary } from "./calculateSexagenary.ts";

const from = {
  zonedDateTime: Temporal.ZonedDateTime.from({
    timeZone: "+08:00",
    year: 2026,
    month: 1,
    day: 1,
    hour: 0,
    minute: 0,
    second: 0,
  }),
  sexagenaryDate: {
    year: 41, // 乙巳
    month: 24, // 戊子
    day: 11, // 乙亥
    hour: 12, // 丙子
  },
};

// generate sexagenary calendar
const sexagenaryCalendar = calculateSexagenary(from);
const result = {
  plainDateTime: from.zonedDateTime.toString({
    timeZoneName: "never",
    offset: "never",
  }),
  sexagenaryDateTime: from.sexagenaryDate,
  sexagenaryCalendar,
  version: Date.now(),
};
console.log(JSON.stringify(result));
// sexagenaryCalendar.forEach(([datetime, year, month]) => {
//   console.log(
//     `${datetime} - ${sexagenaryNums.get(year)}, ${sexagenaryNums.get(month)}`,
//   );
// });
