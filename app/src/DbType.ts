export const DbMessageType = {
  initializeDb: "initializeDb",
  fetchByDays: "fetchByDays",
  fetchByDaysHours: "fetchByDaysHours",
  fetchByPlainDateTime: "fetchByPlainDateTime",
  fetchByArrayOfDaysHours: "fetchByArrayOfDaysHours",
} as const;

export type DbCalendarRecord = [
  string,
  number,
  number,
  number,
  number | undefined,
];
