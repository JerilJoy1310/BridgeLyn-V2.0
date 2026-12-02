import type { LucideIcon } from "lucide-react";

import Box from "@mui/material/Box";
import Card from "@mui/material/Card";
import Typography from "@mui/material/Typography";

export interface SectionCardProps {
  /** The card's heading (an h2 by default). */
  title?: React.ReactNode;
  /** One line under the title. */
  subtitle?: React.ReactNode;
  icon?: LucideIcon;
  /** Right side of the header: a link or small button. */
  action?: React.ReactNode;
  /** Heading level for the title. */
  headingLevel?: "h2" | "h3";
  /** Remove the inner padding (lists that run edge to edge). */
  flush?: boolean;
  children?: React.ReactNode;
  sx?: React.ComponentProps<typeof Card>["sx"];
}

/**
 * Maya Kit SectionCard (ADR-025) — the white card every page builds from:
 * an icon + title header with one optional action, then the content.
 */
export function SectionCard({
  title,
  subtitle,
  icon: Icon,
  action,
  headingLevel = "h2",
  flush = false,
  children,
  sx,
}: SectionCardProps) {
  const pad = { xs: 2.5, sm: 3 };
  return (
    <Card sx={{ height: "100%", display: "flex", flexDirection: "column", ...sx }}>
      {title ? (
        <Box sx={{ display: "flex", flexWrap: "wrap", alignItems: "flex-start", gap: 1.25, px: pad, pt: pad, pb: flush ? 2 : 0 }}>
          {Icon ? (
            <Box
              aria-hidden
              sx={{
                width: 34,
                height: 34,
                borderRadius: "10px",
                flexShrink: 0,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                bgcolor: "action.selected",
                color: "primary.main",
              }}
            >
              <Icon size={18} />
            </Box>
          ) : null}
          {/* The action drops below the title when a long title (or language) needs the room. */}
          <Box sx={{ minWidth: 0, flex: "1 1 160px", pt: Icon ? 0.5 : 0 }}>
            <Typography variant="h6" component={headingLevel} sx={{ fontSize: 17, lineHeight: 1.3 }}>
              {title}
            </Typography>
            {subtitle ? (
              <Typography variant="body2" color="text.secondary" sx={{ mt: 0.25 }}>
                {subtitle}
              </Typography>
            ) : null}
          </Box>
          {action ? <Box sx={{ flexShrink: 0, ml: "auto" }}>{action}</Box> : null}
        </Box>
      ) : null}
      <Box sx={{ flex: 1, px: flush ? 0 : pad, pt: title ? (flush ? 0 : 2) : pad, pb: flush ? 1 : pad }}>{children}</Box>
    </Card>
  );
}
