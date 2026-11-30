import Box from "@mui/material/Box";
import CircularProgress from "@mui/material/CircularProgress";

/** Centered loading spinner. */
export function Spinner({ size = 28 }: { size?: number }) {
  return (
    <Box sx={{ display: "flex", justifyContent: "center", py: 4 }}>
      <CircularProgress size={size} />
    </Box>
  );
}
