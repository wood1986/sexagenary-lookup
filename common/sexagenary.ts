export const heavenlyStems = [
  "甲",
  "乙",
  "丙",
  "丁",
  "戊",
  "己",
  "庚",
  "辛",
  "壬",
  "癸",
].reduce((map, stem, index) => {
  map.set(stem, index);
  map.set(index, stem);
  return map;
}, new Map<string | number, string | number>());
export const heavenlyStemsLen = 10;

export const earthlyBranches = [
  "子",
  "丑",
  "寅",
  "卯",
  "辰",
  "巳",
  "午",
  "未",
  "申",
  "酉",
  "戌",
  "亥",
].reduce((map, branch, index) => {
  map.set(branch, index);
  map.set(index, branch);
  return map;
}, new Map<string | number, string | number>());
export const earthlyBranchesLen = 12;

export const sexagenaryNums: Map<string | number, string | number> = Array(60)
  .fill(0)
  .reduce((map, _, index) => {
    const sexagenary =
      heavenlyStems.get(index % heavenlyStemsLen)!.toString()! +
      earthlyBranches.get(index % earthlyBranchesLen)!.toString()!;
    map.set(sexagenary, index);
    map.set(index, sexagenary);
    return map;
  }, new Map<string | number, string | number>());
export const sexagenaryNumsLen = 60;

export const earthlyBranchTimes: Map<string, [string, string, string]> =
  new Map([
    ["子", ["23:00", "00:00", "01:00"]],
    ["丑", ["01:00", "02:00", "03:00"]],
    ["寅", ["03:00", "04:00", "05:00"]],
    ["卯", ["05:00", "06:00", "07:00"]],
    ["辰", ["07:00", "08:00", "09:00"]],
    ["巳", ["09:00", "10:00", "11:00"]],
    ["午", ["11:00", "12:00", "13:00"]],
    ["未", ["13:00", "14:00", "15:00"]],
    ["申", ["15:00", "16:00", "17:00"]],
    ["酉", ["17:00", "18:00", "19:00"]],
    ["戌", ["19:00", "20:00", "21:00"]],
    ["亥", ["21:00", "22:00", "23:00"]],
  ]);

export function getEarthlyBranchTime(
  time: string,
): [string, string, string, string] | undefined {
  const entries = Array.from(earthlyBranchTimes.entries());
  const index = entries.findIndex(([, [start, mid, end]]) => {
    return (
      ("23:00" <= time && time < "24:00") ||
      (time >= start && time <= mid) ||
      (time >= mid && time < end)
    );
  });

  return index !== -1 ? [entries[index][0], ...entries[index][1]] : undefined;
}
