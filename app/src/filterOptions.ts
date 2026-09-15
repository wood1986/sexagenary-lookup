import {
  earthlyBranches,
  earthlyBranchesLen,
  heavenlyStems,
  heavenlyStemsLen,
  sexagenaryNums,
  sexagenaryNumsLen,
} from "../../common/sexagenary";

export type FilterType = "months" | "days" | "hours";

export type FilterOption = {
  key: string;
  numbers: number[];
  type: FilterType;
};

export type Filter = {
  months?: FilterOption[];
  days?: FilterOption[];
  hours?: FilterOption[];
};

export const sexagenaryOptions: FilterOption[] = Array(sexagenaryNumsLen)
  .fill(0)
  .reduce((options, _, i) => {
    const sexagenary = sexagenaryNums.get(i)?.toString();
    options.push({ key: sexagenary, numbers: [i], type: "天干地支" });
    return options;
  }, [])
  .sort((a: FilterOption, b: FilterOption) => {
    const aStemIndex = a.numbers[0] % heavenlyStemsLen;
    const bStemIndex = b.numbers[0] % heavenlyStemsLen;
    if (aStemIndex !== bStemIndex) {
      return aStemIndex - bStemIndex;
    }
    const aBranchIndex = a.numbers[0] / earthlyBranchesLen;
    const bBranchIndex = b.numbers[0] / earthlyBranchesLen;
    return aBranchIndex - bBranchIndex;
  });

export const stemOptions: FilterOption[] = Array(heavenlyStemsLen)
  .fill(0)
  .reduce((options, _, i) => {
    const stems = Array(earthlyBranchesLen >> 1)
      .fill(0)
      .reduce((acc, _, j) => {
        acc.push(i + j * heavenlyStemsLen);
        return acc;
      }, []);

    options.push({
      key: `${heavenlyStems.get(i)?.toString()}*`,
      numbers: stems,
      type: "天干",
    });
    return options;
  }, []);

export const branchOptions: FilterOption[] = Array(earthlyBranchesLen)
  .fill(0)
  .reduce((options, _, i) => {
    const branches = Array(heavenlyStemsLen >> 1)
      .fill(0)
      .reduce((acc, _, j) => {
        acc.push(i + j * earthlyBranchesLen);
        return acc;
      }, []);
    options.push({
      key: `*${earthlyBranches.get(i)?.toString()}`,
      numbers: branches,
      type: "地支",
    });
    return options;
  }, []);

const options = [...sexagenaryOptions, ...stemOptions, ...branchOptions].reduce(
  (options, option) => {
    options.set(option.key, option);
    return options;
  },
  new Map<string, FilterOption>(),
);

export function toFilter(string: string | null): Filter | null {
  const group = string
    ?.replaceAll("-", "")
    ?.match(/((.*?)月)?((.*?)日)?((.*?)時)?/);
  const months = group?.[2]
    ?.split(".")
    ?.map((key) => options.get(key))
    .filter((value) => !!value);
  const days = group?.[4]
    ?.split(".")
    ?.map((key) => options.get(key))
    .filter((value) => !!value);
  const hours = group?.[6]
    ?.split(".")
    ?.map((key) => options.get(key))
    .filter((value) => !!value);

  let filter: Filter | null = null;
  if (months) {
    filter = { ...(filter || {}), months };
  }
  if (days) {
    filter = { ...(filter || {}), days };
  }
  if (hours) {
    filter = { ...(filter || {}), hours };
  }

  return filter;
}

export function toString(filter: Filter): string {
  const strings = [];

  if (filter.months && filter.months.length > 0) {
    strings.push(filter.months.map((option) => option.key).join(".") + "月");
  }
  if (filter.days && filter.days.length > 0) {
    strings.push(filter.days.map((option) => option.key).join(".") + "日");
  }
  if (filter.hours && filter.hours.length > 0) {
    strings.push(filter.hours.map((option) => option.key).join(".") + "時");
  }

  return strings.join("-");
}
