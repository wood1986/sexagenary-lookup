import BookmarkAdd from "@mui/icons-material/BookmarkAdd";
import Close from "@mui/icons-material/Close";
import Container from "@mui/material/Container";
import FormControl from "@mui/material/FormControl";
import IconButton from "@mui/material/IconButton";
import InputLabel from "@mui/material/InputLabel";
import ListSubheader from "@mui/material/ListSubheader";
import MenuItem from "@mui/material/MenuItem";
import Select from "@mui/material/Select";
import type { SelectChangeEvent } from "@mui/material/Select";
import Tooltip from "@mui/material/Tooltip";
import { useSearchParams } from "react-router";
import { flexRowCenterSx, iconButtonSx } from "../commonSx";
import {
  branchOptions,
  sexagenaryOptions,
  toFilter,
  toString,
  type FilterType,
} from "../filterOptions";
import { use } from "react";

export type FilterOption = {
  key: string;
  numbers: number[];
  type: string;
};
const dayOptions = [...sexagenaryOptions];
const hourOptions = [...branchOptions, ...sexagenaryOptions];

function Filter({
  options,
  type,
  label,
}: {
  options: FilterOption[];
  type: FilterType;
  label: string;
}) {
  const [searchParams, setSearchParams] = useSearchParams();
  const filterOptions: FilterOption[] =
    toFilter(searchParams.get("q"))?.[type] || [];

  const onChange = (event: SelectChangeEvent<string>) => {
    const key = event.target.value;
    const selected = options.find((o) => o.key === key);
    const filter = {
      ...(toFilter(searchParams.get("q")) || {}),
      [type]: selected ? [selected] : undefined,
    };
    const string = filter ? toString(filter) : "";
    const nextURLSearchParams = new URLSearchParams(searchParams.toString());
    nextURLSearchParams.delete("q");
    if (string) {
      nextURLSearchParams.set("q", string);
    }
    setSearchParams(nextURLSearchParams);
  };

  const menuItems = Object.entries(
    options.reduce<Record<string, FilterOption[]>>((acc, option) => {
      (acc[option.type] ??= []).push(option);
      return acc;
    }, {}),
  ).flatMap(([group, opts]) => [
    <ListSubheader key={group}>{group}</ListSubheader>,
    ...opts.map((option) => (
      <MenuItem key={option.key} value={option.key}>
        {option.key.replace("*", "＊")}
      </MenuItem>
    )),
  ]);

  const onClear = () => {
    const filter = {
      ...(toFilter(searchParams.get("q")) || {}),
      [type]: undefined,
    };
    const string = filter ? toString(filter) : "";
    const nextURLSearchParams = new URLSearchParams(searchParams.toString());
    nextURLSearchParams.delete("q");
    if (string) {
      nextURLSearchParams.set("q", string);
    }
    setSearchParams(nextURLSearchParams);
  };

  const hasValue = filterOptions.length > 0;

  return (
    <FormControl sx={{ flex: 1 }} size="small">
      <InputLabel>{label}</InputLabel>
      <Select
        value={filterOptions[0]?.key ?? ""}
        onChange={onChange}
        label={label}
        {...(hasValue && {
          IconComponent: () => (
            <IconButton
              size="small"
              onClick={onClear}
              sx={{ position: "absolute", right: 7 }}
            >
              <Close fontSize="small" />
            </IconButton>
          ),
        })}
        MenuProps={{
          anchorOrigin: { vertical: -8, horizontal: "left" },
          transformOrigin: { vertical: "bottom", horizontal: "left" },
          slotProps: { paper: { sx: { maxHeight: 300 } } },
        }}
      >
        {menuItems}
      </Select>
    </FormControl>
  );
}

export function FilterSection({
  calendarRecordsPromise,
}: {
  calendarRecordsPromise?: Promise<Array<unknown>>;
}) {
  const hasResult = calendarRecordsPromise
    ? use(calendarRecordsPromise).length > 0
    : false;
  const [searchParams, setSearchParams] = useSearchParams();
  const querystring = searchParams.get("q");
  const bookmarks = searchParams.getAll("f");
  const isBookmarked = bookmarks.includes(querystring!);
  const filter = toFilter(querystring);
  const disabled = isBookmarked || (filter?.days?.length || 0) === 0;
  const isBookmarkable =
    (filter?.days?.length || 0) > 0 && (filter?.hours?.length || 0) > 0;

  return (
    <Container
      sx={{
        ...flexRowCenterSx,
        gap: 1,
      }}
    >
      <Filter label="日" type="days" options={dayOptions} />
      <Filter label="時" type="hours" options={hourOptions} />
      {hasResult && isBookmarkable && (
        <Tooltip title="已經記低咗" disableHoverListener={!isBookmarked}>
          <span>
            <IconButton
              aria-label="記低先"
              size="small"
              sx={{
                ...iconButtonSx,
                "&.Mui-disabled": {
                  backgroundColor: "action.disabledBackground",
                  color: "action.disabled",
                },
              }}
              onClick={() => {
                const nextURLSearchParams = new URLSearchParams(
                  searchParams.toString(),
                );
                nextURLSearchParams.append("f", querystring!);
                setSearchParams(nextURLSearchParams);
              }}
              disabled={disabled}
            >
              <BookmarkAdd />
            </IconButton>
          </span>
        </Tooltip>
      )}
    </Container>
  );
}
