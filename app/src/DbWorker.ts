import { lookup, type SexagenaryLookup } from "./utils/sexagenary";
import { DbMessageType } from "./DbType";

let sexagenaryLookupPromise: Promise<SexagenaryLookup> | null = null;

self.onmessage = async (event) => {
  const sexagenaryLookup = await sexagenaryLookupPromise;
  console.time(`DbWorker: ${event.data.type}`);
  switch (event.data.type) {
    case DbMessageType.initializeDb: {
      try {
        sexagenaryLookupPromise = lookup(
          await (await fetch(event.data.payload.url)).json(),
        );
        await sexagenaryLookupPromise;
        self.postMessage({
          type: DbMessageType.initializeDb,
          result: true,
        });
      } catch (error) {
        reportError(error);
      }
      break;
    }
    case DbMessageType.fetchByDays: {
      if (!sexagenaryLookup) {
        reportError(new Error("Database not initialized"));
        return;
      }

      const result = await sexagenaryLookup.byDays(
        event.data.payload.days,
        event.data.payload.since,
      );
      self.postMessage({ type: DbMessageType.fetchByDays, result });
      break;
    }
    case DbMessageType.fetchByDaysHours: {
      if (!sexagenaryLookup) {
        reportError(new Error("Database not initialized"));
        return;
      }

      const result = await sexagenaryLookup.byDaysHours(
        event.data.payload.days,
        event.data.payload.hours,
        event.data.payload.since,
      );
      self.postMessage({ type: DbMessageType.fetchByDaysHours, result });
      break;
    }
    case DbMessageType.fetchByPlainDateTime: {
      if (!sexagenaryLookup) {
        reportError(new Error("Database not initialized"));
        return;
      }

      const result = await sexagenaryLookup.byPlainDateTime(
        event.data.payload.plainDateTime,
      );
      self.postMessage({ type: DbMessageType.fetchByPlainDateTime, result });
      break;
    }
    case DbMessageType.fetchByArrayOfDaysHours: {
      if (!sexagenaryLookup) {
        reportError(new Error("Database not initialized"));
        return;
      }

      const result = await sexagenaryLookup.byArrayOfDaysHours(
        event.data.payload,
      );
      self.postMessage({ type: DbMessageType.fetchByArrayOfDaysHours, result });
      break;
    }
    default:
      break;
  }
  console.timeEnd(`DbWorker: ${event.data.type}`);
};
