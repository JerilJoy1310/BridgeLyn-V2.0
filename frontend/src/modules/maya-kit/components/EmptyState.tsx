import type { LucideIcon } from "lucide-react";
import { Inbox } from "lucide-react";

import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";

export interface EmptyStateProps {
  /** The same icon the area uses in the nav. */
  icon?: LucideIcon;
  /** Name the empty thing plainly: "No applications yet". */
  title: string;
  /** What fills it, in one sentence. */
  description?: string;
  /** Usually one Button. */
  action?: React.ReactNode;
  /** Smaller padding when the state sits inside a card. */
  dense?: boolean;
}

/**
 * Maya Kit EmptyState (ADR-024) — what a list, table or page shows when it has
 * nothing yet, and the one step that fills it.
 */
export function EmptyState({ icon: Icon = Inbox, title, description, action, dense = false }: EmptyStateProps) {
  return (
    <Box
      sx={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        textAlign: "center",
        px: 3,
        py: dense ? 3 : 5,
      }}
    >
      <Box
        aria-hidden
        sx={{
          width: dense ? 48 : 56,
          height: dense ? 48 : 56,
          borderRadius: "50%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          bgcolor: "action.selected",
          color: "primary.main",
        }}
      >
        <Icon size={dense ? 22 : 26} />
      </Box>
      <Typography variant="h6" component="p" sx={{ mt: 2 }}>
        {title}
      </Typography>
      {description ? (
        <Typography variant="body2" color="text.secondary" sx={{ mt: 0.75, maxWidth: 420 }}>
          {description}
        </Typography>
      ) : null}
      {action ? <Box sx={{ mt: 2.5 }}>{action}</Box> : null}
    </Box>
  );
}
