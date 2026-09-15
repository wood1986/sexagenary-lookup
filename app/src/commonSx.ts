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

export const iconButtonSx = {
  backgroundColor: "primary.main",
  color: "primary.contrastText",
  "&:hover": { backgroundColor: "primary.dark" },
};
