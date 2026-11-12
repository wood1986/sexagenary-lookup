export const flexCenterSx = {
  display: "inline-flex",
  alignItems: "center",
  justifyContent: "center",
};

export const flexRowCenterSx = {
  ...flexCenterSx,
  flexDirection: "row",
};

export const flexColCenterSx = {
  ...flexCenterSx,
  flexDirection: "column",
};

export const outlinedBoxSx = {
  border: 1,
  borderRadius: 4,
  borderColor: "grey.800",
};

export const iconButtonSx = {
  backgroundColor: "primary.main",
  color: "primary.contrastText",
  "&:hover": { backgroundColor: "primary.dark" },
};
