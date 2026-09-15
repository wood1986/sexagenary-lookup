import Chip from "@mui/material/Chip";
import Container from "@mui/material/Container";
import { useSearchParams } from "react-router";
import IconButton from "@mui/material/IconButton";
import Tooltip from "@mui/material/Tooltip";
import Link from "@mui/icons-material/Link";
import { DragDropProvider } from "@dnd-kit/react";
import { useSortable } from "@dnd-kit/react/sortable";
import { move } from "@dnd-kit/helpers";
import { Activity, useRef, useState } from "react";
import Clear from "@mui/icons-material/Clear";
import AllInclusive from "@mui/icons-material/AllInclusive";
import { iconButtonSx } from "../commonSx";
import { Box } from "@mui/material";

export function FilterChip({
  id,
  ref,
  onClick,
  onDelete,
}: {
  id: string;
  ref?: (element: Element | null) => void;
  onClick?: () => void;
  onDelete?: () => void;
}) {
  return <Chip ref={ref} label={id} onClick={onClick} onDelete={onDelete} />;
}

function SortableChip({ id, index }: { id: string; index: number }) {
  const [searchParams, setSearchParams] = useSearchParams();
  const { ref } = useSortable({ id, index });

  const onClick = (bookmark: string) => {
    bookmark = bookmark.replaceAll("＊", "*");
    const nextURLSearchParams = new URLSearchParams(searchParams.toString());
    nextURLSearchParams.set("q", bookmark.replaceAll("＊", "*"));
    setSearchParams(nextURLSearchParams);
  };

  const onDelete = (bookmark: string) => {
    bookmark = bookmark.replaceAll("＊", "*");
    const nextURLSearchParams = new URLSearchParams(searchParams.toString());
    const filters = nextURLSearchParams
      .getAll("f")
      .filter((b) => b !== bookmark);
    nextURLSearchParams.delete("f");
    filters.forEach((f) => nextURLSearchParams.append("f", f));
    setSearchParams(nextURLSearchParams);
  };

  return (
    <FilterChip
      id={id}
      ref={ref}
      onClick={() => onClick(id)}
      onDelete={() => onDelete(id)}
    />
  );
}

export function Bookmark() {
  const [searchParams, setSearchParams] = useSearchParams();
  const anchorRef = useRef<HTMLDivElement>(null);
  const [tooltipOpen, setTooltipOpen] = useState(false);
  const bookmarks = searchParams.getAll("f");

  const onDragEnd: React.ComponentProps<
    typeof DragDropProvider
  >["onDragEnd"] = (event) => {
    const reordered = move(bookmarks, event);

    const nextURLSearchParams = new URLSearchParams(searchParams.toString());
    nextURLSearchParams.delete("f");
    reordered.forEach((f) => nextURLSearchParams.append("f", f));
    setSearchParams(nextURLSearchParams);
  };

  return (
    <Container
      ref={anchorRef}
      sx={{
        display: "inline-flex",
        flexDirection: "row",
        padding: 2,
        gap: 1,
      }}
    >
      <DragDropProvider onDragEnd={onDragEnd}>
        <Container
          sx={{
            display: "inline-flex",
            flexWrap: "nowrap",
            flexDirection: "row",
            overflow: "auto",
            gap: 1,
            maskImage:
              "linear-gradient(to right, transparent, black 16px, black calc(100% - 16px), transparent)",
          }}
        >
          {[...bookmarks].map((bookmark, index) => (
            <SortableChip
              key={bookmark}
              id={bookmark.replaceAll("*", "＊")}
              index={index}
            />
          ))}
        </Container>
      </DragDropProvider>
      <Box
        sx={{
          display: "inline-flex",
          flexDirection: "row",
          gap: 1,
        }}
      >
        <Activity mode={bookmarks.length > 0 ? "visible" : "hidden"}>
          {bookmarks.length > 1 ? (
            <>
              <IconButton
                size="small"
                sx={iconButtonSx}
                onClick={() => {
                  const nextURLSearchParams = new URLSearchParams(
                    searchParams.toString(),
                  );
                  nextURLSearchParams.delete("f");
                  setSearchParams(nextURLSearchParams);
                }}
              >
                <Clear />
              </IconButton>
              <IconButton
                size="small"
                sx={iconButtonSx}
                onClick={() => {
                  const nextURLSearchParams = new URLSearchParams(
                    searchParams.toString(),
                  );
                  nextURLSearchParams.set("q", "f");
                  setSearchParams(nextURLSearchParams);
                }}
              >
                <AllInclusive />
              </IconButton>
            </>
          ) : null}
          <Tooltip
            title="整好左喇！"
            open={tooltipOpen}
            disableHoverListener
            onClose={() => setTooltipOpen(false)}
          >
            <IconButton
              aria-label="比條拎我"
              size="small"
              onClick={() => {
                const url = new URL(
                  `${window.location.origin}${window.location.pathname}`,
                );
                searchParams
                  .getAll("f")
                  .forEach((f) => url.searchParams.append("f", f));
                navigator.clipboard?.writeText(url.toString());
                setTooltipOpen(true);
              }}
              sx={iconButtonSx}
            >
              <Link />
            </IconButton>
          </Tooltip>
        </Activity>
      </Box>
    </Container>
  );
}
