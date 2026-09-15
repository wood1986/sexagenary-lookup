import Container from "@mui/material/Container";
import Typography from "@mui/material/Typography";
import { flexCenterSx } from "../commonSx";

export function MessageBox({ message }: { message: string }) {
  return (
    <Container disableGutters sx={{ ...flexCenterSx, flex: 1 }}>
      <Typography variant="h5">{message}</Typography>
    </Container>
  );
}
