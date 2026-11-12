import { memo, use, useEffect, useState } from "react";
import List from "@mui/material/List";
import ListItem from "@mui/material/ListItem";
import { useTheme } from "@mui/material/styles";

import { type DbCalendarRecord } from "../DbType";
import { Day } from "./Day";
import { MessageBox } from "./MessageBox";

const INITIAL_RENDER_COUNT = 32;
const RENDER_INCREMENT = 32;

export function Calendar({
  calendarRecordsPromise,
}: {
  calendarRecordsPromise: Promise<Array<DbCalendarRecord>>;
}) {
  const calendarRecords = use(calendarRecordsPromise);
  const [renderCount, setRenderCount] = useState(INITIAL_RENDER_COUNT);
  const visibleRecords = calendarRecords.slice(0, renderCount);

  useEffect(() => {
    const handleScroll = () => {
      const scrollTop = window.scrollY || document.documentElement.scrollTop;
      const clientHeight = window.innerHeight;
      const scrollHeight = document.documentElement.scrollHeight;
      const threshold = window.innerHeight; // pixels from bottom

      // If we're within threshold of the bottom and haven't rendered all items
      if (
        scrollHeight - (scrollTop + clientHeight) < threshold &&
        renderCount < calendarRecords.length
      ) {
        setRenderCount((prev) =>
          Math.min(prev + RENDER_INCREMENT, calendarRecords.length),
        );
      }
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();
    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, [renderCount, calendarRecords.length]);

  if (calendarRecords.length === 0) {
    return <MessageBox message="搵唔到。" />;
  }

  return (
    <List
      sx={{
        margin: "0 auto",
        display: "inline-flex",
        flexDirection: "column",
        flex: 1,
        gap: 1,
      }}
    >
      {visibleRecords.map((record, index) => {
        return (
          <DayListItem
            key={`${record[0]}.${record[1]}.${record[2]}.${record[3]}.${record[4] || ""}`}
            record={record}
            index={index}
          />
        );
      })}
    </List>
  );
}

const DayListItem = memo(
  ({ record, index }: { record: DbCalendarRecord; index: number }) => {
    const theme = useTheme();
    const [plainDateTime, year, month, day, hour] = record;
    return (
      <ListItem
        key={`${plainDateTime}.${year}.${month}.${day}.${hour || ""}`}
        sx={{
          backgroundColor: index % 2 === 0 ? "action.selected" : "action.hover",
          borderRadius: ".8em",
          transition: "all 0.2s ease-in-out",
          boxShadow:
            theme.palette.mode === "dark" ? theme.shadows[1] : theme.shadows[2],
          "&:hover": {
            backgroundColor:
              index % 2 === 0 ? "action.focus" : "action.selected",
            boxShadow:
              theme.palette.mode === "dark"
                ? theme.shadows[2]
                : theme.shadows[4],
            transform: "translateY(-1px)",
          },
          ...(hour !== undefined && {
            cursor: "pointer",
            "&:active": {
              transform: "translateY(0)",
              boxShadow:
                theme.palette.mode === "dark"
                  ? theme.shadows[0]
                  : theme.shadows[1],
            },
          }),
        }}
      >
        <Day
          plainDateTime={plainDateTime}
          year={year}
          month={month}
          day={day}
          hour={hour}
        />
      </ListItem>
    );
  },
);
