import { Temporal } from "temporal-polyfill";
import {
  sexagenaryNumsLen,
  earthlyBranches,
  earthlyBranchesLen,
  getEarthlyBranchTime,
  earthlyBranchTimes,
  heavenlyStemsLen,
} from "../../../common/sexagenary.ts";
import type { DbCalendarRecord } from "../DbType.ts";

export type SexagenaryCalendar = {
  plainDateTime: string;
  sexagenaryDateTime: {
    year: number;
    month: number;
    day: number;
    hour: number;
  };
  sexagenaryCalendar: [string, number, number][];
  version: number;
};

export type SexagenaryLookup = {
  byPlainDateTime: (plainDateTime: string) => Promise<DbCalendarRecord>;
  byDays: (days: Set<number>, since?: string) => Promise<DbCalendarRecord[]>;
  byDaysHours: (
    days: Set<number>,
    hours: Set<number>,
    since?: string,
  ) => Promise<DbCalendarRecord[]>;
  byArrayOfDaysHours: (
    array: {
      days: Set<number>;
      hours: Set<number>;
      since?: string;
    }[],
  ) => Promise<DbCalendarRecord[]>;
};

const STORE_NAME = "calendars";

export async function lookup({
  version,
  sexagenaryCalendar,
  plainDateTime,
  sexagenaryDateTime,
}: SexagenaryCalendar) {
  // open IndexedDB and create object store if not exists
  const request = indexedDB.open("sexagenaryCalendar", version);
  request.onupgradeneeded = () => {
    const db = request.result;
    if (db.objectStoreNames.contains(STORE_NAME)) {
      db.deleteObjectStore(STORE_NAME);
    }
    const store = db.createObjectStore(STORE_NAME, {
      keyPath: "plainDateTime",
    });
    store.createIndex("year", "year", { unique: false });
    store.createIndex("month", "month", { unique: false });

    sexagenaryCalendar.forEach(([plainDateTime, year, month]) => {
      store.put({ plainDateTime, year, month });
    });
  };

  const db = await new Promise<IDBDatabase>((resolve, reject) => {
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });

  const tPlainDateTime = Temporal.PlainDateTime.from(plainDateTime);
  const numOfDays = Math.floor(
    tPlainDateTime.add({ years: 60 }).since(tPlainDateTime).days / 60,
  );

  /**
   * Find the nearest record whose plainDateTime is <= the given dateTime.
   * Uses a cursor on the primary key (plainDateTime, which sorts as ISO string).
   */
  async function byPlainDateTime(
    plainDateTime: string,
  ): Promise<DbCalendarRecord> {
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, "readonly");
      const store = tx.objectStore(STORE_NAME);

      // Open a cursor starting at plainDateTime and going backwards
      const range = IDBKeyRange.upperBound(plainDateTime);
      const cursorReq = store.openCursor(range, "prev");

      const day =
        (Temporal.PlainDateTime.from(plainDateTime).since(tPlainDateTime).days +
          sexagenaryDateTime.day) %
        sexagenaryNumsLen;
      const time = Temporal.PlainDateTime.from(plainDateTime)
        .toPlainTime()
        .toString({ smallestUnit: "second" });
      const branch = earthlyBranches.get(
        getEarthlyBranchTime(time)![0],
      )! as number;

      const hour =
        ((day + (time >= "23:00:00" ? 1 : 0)) % (heavenlyStemsLen >> 1)) *
          earthlyBranchesLen +
        branch;

      cursorReq.onsuccess = () => {
        const cursor = cursorReq.result;
        if (!cursor) {
          resolve([
            plainDateTime,
            sexagenaryCalendar[0][1],
            sexagenaryCalendar[0][2],
            day,
            hour,
          ]);
          return;
        }

        const { year, month } = cursor.value;
        resolve([plainDateTime, year, month, day, hour]);
      };
      cursorReq.onerror = () => reject(cursorReq.error);
    });
  }

  async function byDays(days: Set<number>, since?: string) {
    return (
      await Promise.all(
        Array.from(days).map(async (day) => {
          const offset =
            (day - sexagenaryDateTime.day + sexagenaryNumsLen) %
            sexagenaryNumsLen;

          return await Promise.all(
            Array(numOfDays)
              .fill(0)
              .map(async (_, index) => {
                const daysToAdd = offset + index * sexagenaryNumsLen;
                const plainDate = tPlainDateTime
                  .add({ days: daysToAdd })
                  .toPlainDate()
                  .toString();

                const [plainDateTime, sexagenaryYear, sexagenaryMonth] =
                  await byPlainDateTime(
                    Temporal.PlainDateTime.from(
                      `${plainDate}T00:00:00`,
                    ).toString(),
                  );

                if (since && plainDateTime < since) {
                  return null;
                }

                return [
                  plainDateTime,
                  sexagenaryYear,
                  sexagenaryMonth,
                  day,
                  undefined,
                ] as DbCalendarRecord;
              }),
          );
        }),
      )
    )
      .flat()
      .filter((item): item is DbCalendarRecord => item !== null)
      .sort((a, b) => a[0].localeCompare(b[0]));
  }

  async function byArrayOfDaysHours(
    array: {
      days: Set<number>;
      hours: Set<number>;
      since?: string;
    }[],
  ) {
    const results = await Promise.all(
      array.map(({ days, hours, since }) => byDaysHours(days, hours, since)),
    );
    return Object.entries(
      Object.groupBy(
        results.flat().sort((a, b) => a[0].localeCompare(b[0])),
        (record: DbCalendarRecord) => record[0],
      ),
    )
      .map(([, group]) => group?.[0])
      .filter((item): item is DbCalendarRecord => !!item) as DbCalendarRecord[];
  }

  async function byDaysHours(
    days: Set<number>,
    hours: Set<number>,
    since?: string,
  ) {
    return (
      await Promise.all(
        Array.from(days).map(async (day) => {
          const offset =
            (day - sexagenaryDateTime.day + sexagenaryNumsLen) %
            sexagenaryNumsLen;

          return (
            await Promise.all(
              Array(numOfDays)
                .fill(0)
                .map(async (_, index) => {
                  const daysToAdd = offset + index * sexagenaryNumsLen;
                  const plainDate = tPlainDateTime
                    .add({ days: daysToAdd })
                    .toPlainDate()
                    .toString();

                  return await Promise.all(
                    Array.from(hours).map(async (hour) => {
                      const stemGroup = day % (heavenlyStemsLen >> 1);
                      if (
                        !(
                          stemGroup * earthlyBranchesLen <= hour &&
                          (stemGroup + 1) * earthlyBranchesLen > hour
                        )
                      ) {
                        return null;
                      }

                      const branch = earthlyBranches.get(
                        hour % earthlyBranchesLen,
                      ) as string;
                      const time = earthlyBranchTimes.get(branch)![1]!;
                      const plainDateTime = `${plainDate}T${time}:00`;

                      if (since && plainDateTime < since) {
                        return null;
                      }

                      const [, sexagenaryYear, sexagenaryMonth] =
                        await byPlainDateTime(plainDateTime);

                      return [
                        plainDateTime,
                        sexagenaryYear,
                        sexagenaryMonth,
                        day,
                        hour,
                      ] as DbCalendarRecord;
                    }),
                  );
                }),
            )
          ).flat();
        }),
      )
    )
      .flat()
      .filter((item): item is DbCalendarRecord => item !== null)
      .sort((a, b) => a[0].localeCompare(b[0]));
  }

  return {
    byDays,
    byDaysHours,
    byArrayOfDaysHours,
    byPlainDateTime,
  };
}
