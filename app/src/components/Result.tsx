import Container from "@mui/material/Container";
import IconButton from "@mui/material/IconButton";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import {
  Activity,
  Suspense,
  use,
  useCallback,
  useEffect,
  useState,
  useMemo,
} from "react";
import { useSearchParams } from "react-router";
import { Temporal } from "temporal-polyfill";

import { DbMessageType, type DbCalendarRecord } from "../DbType";
import { Now } from "./Day";
import { Calendar } from "./Calendar";
import { MessageBox } from "./MessageBox";
import { DbWorkerContext } from "../providers/DbWorkerProvider";
import { toFilter } from "../filterOptions";
import { Bookmark, FilterChip } from "./Bookmark";
import { FilterSection } from "./FilterSection";
import { Settings } from "./Settings";

export function Result() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { postMessage, isDbReadyPromise } = use(DbWorkerContext)!;
  const [calendarRecordsPromise, setCalendarRecordsPromise] = useState<
    Promise<Array<DbCalendarRecord>>
  >(isDbReadyPromise.then(() => []));
  const fetchNow = useCallback(async () => {
    const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;
    const zonedDateTime = Temporal.Now.instant().toZonedDateTimeISO(timeZone);
    const plainDate = zonedDateTime.toPlainDate().toString();
    const plainTime = zonedDateTime
      .toPlainTime()
      .toString({ smallestUnit: "second" });
    const plainDateTime = `${plainDate}T${plainTime}`;
    await calendarRecordsPromise;
    const record = await postMessage<DbCalendarRecord>(
      DbMessageType.fetchByPlainDateTime,
      {
        plainDateTime,
      },
    );
    return record;
  }, [postMessage, calendarRecordsPromise]);
  const now = useMemo(() => fetchNow(), [fetchNow]);
  const q = searchParams.get("q");
  const qFilter = useMemo(() => toFilter(q), [q]);
  const fs = searchParams.getAll("f").toString();
  const fFilters = useMemo(
    () =>
      fs
        .split(",")
        .map((f) => toFilter(f))
        .filter((f) => !!f),
    [fs],
  );
  const hasFilters =
    qFilter?.days?.length || 0 || (q === "f" && fFilters.length > 0);

  useEffect(() => {
    const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;
    const since = `${Temporal.Now.instant()
      .toZonedDateTimeISO(timeZone)
      .toPlainDate()
      .toString()}T00:00:00`;

    if (q === "f" && fFilters.length > 0) {
      const arrayOfDaysHours = fFilters.map((filter) => {
        const hours =
          filter.hours?.map((option) => option.numbers).flat() || [];
        const days = filter.days?.map((option) => option.numbers).flat() || [];
        return { days, hours, since };
      });

      isDbReadyPromise.then(() => {
        const payload = postMessage<Array<DbCalendarRecord>>(
          DbMessageType.fetchByArrayOfDaysHours,
          arrayOfDaysHours,
        );
        setCalendarRecordsPromise(payload);
      });

      return;
    }
  }, [isDbReadyPromise, postMessage, fFilters, q]);

  useEffect(() => {
    const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;
    const since = `${Temporal.Now.instant()
      .toZonedDateTimeISO(timeZone)
      .toPlainDate()
      .toString()}T00:00:00`;

    const days = qFilter?.days?.map((option) => option.numbers).flat() || [];
    if (days.length > 0) {
      isDbReadyPromise.then(() => {
        const hours =
          qFilter?.hours?.map((option) => option.numbers).flat() || [];
        if (hours.length > 0) {
          const payload = postMessage<Array<DbCalendarRecord>>(
            DbMessageType.fetchByDaysHours,
            { days, hours, since },
          );
          setCalendarRecordsPromise(payload);
        } else {
          const payload = postMessage<Array<DbCalendarRecord>>(
            DbMessageType.fetchByDays,
            { days, since },
          );
          setCalendarRecordsPromise(payload);
        }
      });

      return;
    }
  }, [isDbReadyPromise, postMessage, qFilter]);

  return (
    <Container
      component="main"
      sx={{ display: "inline-flex", flexDirection: "column", flex: 1 }}
    >
      <Suspense
        fallback={
          <MessageBox message={hasFilters ? "搵緊..." : "查緊今日係咩日..."} />
        }
      >
        <Activity mode={hasFilters ? "hidden" : "visible"}>
          <Container
            sx={{
              display: "flex",
              flexDirection: "column",
              justifyContent: "center",
              flex: 1,
            }}
          >
            <Now initialNow={now} fetchNow={fetchNow} />
            <Settings />
          </Container>
          <Bookmark />
        </Activity>
        <Activity mode={hasFilters ? "visible" : "hidden"}>
          <Calendar calendarRecordsPromise={calendarRecordsPromise} />
        </Activity>
      </Suspense>
      <Container
        sx={{
          display: "inline-flex",
          flexDirection: "row",
          alignItems: "center",
          overflow: "auto",
          position: "sticky",
          zIndex: 1,
          padding: 2,
          paddingBottom: (theme) =>
            `calc(${theme.spacing(2)} + env(safe-area-inset-bottom, 0px))`,
          paddingLeft: (theme) =>
            `max(${theme.spacing(2)}, env(safe-area-inset-left, 0px))`,
          paddingRight: (theme) =>
            `max(${theme.spacing(2)}, env(safe-area-inset-right, 0px))`,
          bottom: 0,
          gap: 1,
          flexWrap: "nowrap",
          backdropFilter: "blur(20px)",
          borderTop: 1,
          borderColor: "divider",
        }}
      >
        {hasFilters ? (
          <IconButton
            aria-label="返回首頁"
            onClick={() => {
              const nextSearchParams = new URLSearchParams(searchParams);
              nextSearchParams.delete("q");
              setSearchParams(nextSearchParams);
            }}
          >
            <ArrowBackIcon />
          </IconButton>
        ) : null}
        {q === "f" ? (
          searchParams
            .getAll("f")
            .map((f) => <FilterChip key={f} id={f.replaceAll("*", "＊")} />)
        ) : (
          <Suspense fallback={<FilterSection />}>
            <FilterSection calendarRecordsPromise={calendarRecordsPromise} />
          </Suspense>
        )}
      </Container>
    </Container>
  );
}
