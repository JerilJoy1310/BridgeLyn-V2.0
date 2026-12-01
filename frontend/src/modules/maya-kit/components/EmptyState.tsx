import type { LucideIcon } from "lucide-react";
import { Inbox } from "lucide-react";

import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import { useTheme } from "@mui/material/styles";

import { brand } from "../theme/tokens";
import { BridgeArcs } from "./BridgeArcs";
import { JoMascot } from "./JoMascot";
import { AvatarStack } from "./PersonAvatar";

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
  /** `icon` (default), `faces` for people-centred areas, `jo` for AI areas. */
  art?: "icon" | "faces" | "jo";
  /** Seeds for the `faces` art. */
  faces?: string[];
}

const DEFAULT_FACES = ["ananya", "rahul", "meera"];

/**
 * Maya Kit EmptyState (ADR-024, ADR-025) — what a list, table or page shows
 * when it has nothing yet, and the one step that fills it, under the
 * bridge-arc lines.
 */
export function EmptyState({
  icon: Icon = Inbox,
  title,
  description,
  action,
  dense = false,
  art = "icon",
  faces = DEFAULT_FACES,
}: EmptyStateProps) {
  const theme = useTheme();
  const arcs = theme.palette.mode === "dark" ? brand.actionOnDark : brand.action;
  return (
    <Box
      sx={{
        position: "relative",
        overflow: "hidden",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        textAlign: "center",
        px: 3,
        py: dense ? 3 : 5,
      }}
    >
      <BridgeArcs
        size={dense ? 240 : 320}
        color={arcs}
        opacity={0.14}
        sx={{ left: "50%", top: dense ? 4 : 10, transform: "translateX(-50%)" }}
      />
      <Box sx={{ position: "relative" }}>
        {art === "jo" ? (
          <JoMascot size={dense ? 52 : 60} />
        ) : art === "faces" ? (
          <AvatarStack seeds={faces} size={dense ? 40 : 46} />
        ) : (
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
        )}
      </Box>
      <Typography variant="h6" component="p" sx={{ position: "relative", mt: 2 }}>
        {title}
      </Typography>
      {description ? (
        <Typography variant="body2" color="text.secondary" sx={{ position: "relative", mt: 0.75, maxWidth: 420 }}>
          {description}
        </Typography>
      ) : null}
      {action ? <Box sx={{ position: "relative", mt: 2.5 }}>{action}</Box> : null}
    </Box>
  );
}
