import { createReadStream } from "node:fs";
import { createInterface } from "node:readline";
import path from "node:path";
import { fileURLToPath } from "node:url";

export type TDBRecord = {
  year: number;
  jd0: number;
  [key: string]: number;
};

export async function parseTDB(
  filePath = `${path.dirname(fileURLToPath(import.meta.url))}/TDBtimes.txt`,
): Promise<{ headers: string[]; records: Map<number, TDBRecord> }> {
  const rl = createInterface({
    input: createReadStream(filePath, "utf-8"),
    crlfDelay: Infinity,
  });

  let headers: string[] = [];
  const records = new Map<number, TDBRecord>();
  let lineNumber = 0;

  for await (const line of rl) {
    lineNumber++;
    const trimmed = line.trim();
    if (!trimmed) continue;

    if (lineNumber === 1) {
      headers = trimmed.split(/\s+/);
      continue;
    }

    const values = trimmed.split(/\s+/);
    if (values.length !== headers.length) {
      console.warn(
        `Line ${lineNumber}: expected ${headers.length} columns, got ${values.length}. Skipping.`,
      );
      continue;
    }

    const record: TDBRecord = { year: 0, jd0: 0 };
    for (let j = 0; j < headers.length; j++) {
      record[headers[j]] = Number(values[j]);
    }
    records.set(record.year, record);
  }

  return { headers, records };
}
