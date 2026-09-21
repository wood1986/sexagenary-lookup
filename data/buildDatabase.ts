import { readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { Temporal } from "temporal-polyfill";
import { calculateSexagenary } from "./calculateSexagenary.ts";

const outputPath = process.argv[2];
if (!outputPath) {
  console.error("Usage: buildDatabase.ts <output-path>");
  process.exit(1);
}
const resolvedOutputPath = resolve(outputPath);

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
const content = {
  plainDateTime: from.zonedDateTime.toString({
    timeZoneName: "never",
    offset: "never",
  }),
  sexagenaryDateTime: from.sexagenaryDate,
  sexagenaryCalendar,
};

// only bump the version when the generated content actually changed
// (comparing everything except `version` itself), so re-running with the
// same input keeps the same version instead of always using Date.now()
let previous: { version?: number } & Record<string, unknown> = {};
try {
  previous = JSON.parse(readFileSync(resolvedOutputPath, "utf8"));
} catch {
  // no previous output (e.g. first run): treat as changed
}
const { version: previousVersion, ...previousContent } = previous;

const version =
  JSON.stringify(previousContent) === JSON.stringify(content)
    ? previousVersion
    : Date.now();

const result = { ...content, version };
writeFileSync(resolvedOutputPath, JSON.stringify(result));
// sexagenaryCalendar.forEach(([datetime, year, month]) => {
//   console.log(
//     `${datetime} - ${sexagenaryNums.get(year)}, ${sexagenaryNums.get(month)}`,
//   );
// });
