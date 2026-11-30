import Box from "@mui/material/Box";
import Paper from "@mui/material/Paper";
import Typography from "@mui/material/Typography";
import { alpha } from "@mui/material/styles";

import { radius } from "../theme/tokens";
import { Brand } from "./Brand";

interface AuthShellProps {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
}

/**
 * Maya Kit AuthShell — the chrome for every auth-flow page (ADR-020). Built on
 * MUI so it follows the active colour mode; the themed gradient and surfaces are
 * derived from the palette, so light/dark switching applies across all auth pages.
 */
export function AuthShell({
  title,
  subtitle,
  children,
  footer,
}: AuthShellProps): React.ReactNode {
  return (
    <Box
      sx={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        px: 2,
        py: { xs: 4, sm: 5 },
        background: (theme) =>
          `radial-gradient(1200px 600px at 0% 0%, ${alpha(theme.palette.primary.main, 0.12)} 0%, transparent 60%), ${
            theme.palette.background.default
          }`,
      }}
    >
      <Paper
        variant="outlined"
        sx={{ width: "100%", maxWidth: 440, p: { xs: 3, sm: 4 }, borderRadius: `${radius.panel}px`, borderColor: "divider" }}
      >
        <Brand subtitle="Connecting Ambition With Experience" />
        <Box sx={{ mt: 4 }}>
          <Typography variant="h6" component="h2" sx={{ fontWeight: 700, color: "text.primary" }}>
            {title}
          </Typography>
          {subtitle ? (
            <Typography variant="body2" sx={{ mt: 0.5, color: "text.secondary" }}>
              {subtitle}
            </Typography>
          ) : null}
        </Box>
        <Box sx={{ mt: 3 }}>{children}</Box>
        {footer ? (
          <Box sx={{ mt: 3, color: "text.secondary" }}>{footer}</Box>
        ) : null}
      </Paper>
    </Box>
  );
}
