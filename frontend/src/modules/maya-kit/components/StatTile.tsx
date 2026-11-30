import type { LucideIcon } from "lucide-react";

import Box from "@mui/material/Box";
import Card from "@mui/material/Card";
import CardActionArea from "@mui/material/CardActionArea";
import CardContent from "@mui/material/CardContent";
import Typography from "@mui/material/Typography";

export interface StatTileProps {
  /** 1–3 words, rendered as an uppercase overline. */
  label: string;
  /** The number, already formatted ("128", "#4", "—" while loading). */
  value: React.ReactNode;
  /** What the number means or how it moved: "who viewed you", "+18 this week". */
  hint?: string;
  icon?: LucideIcon;
  /** `brand` fills the tile with the action colour — one per row, for the number that matters most. */
  tone?: "default" | "brand";
  /** Makes the whole tile a button (e.g. navigate to the detail page). */
  onClick?: () => void;
}

/**
 * Maya Kit StatTile (ADR-025) — one dashboard number with its label and hint.
 * Rows of 2–4 at the top of a dashboard; numbers use tabular figures.
 */
export function StatTile({ label, value, hint, icon: Icon, tone = "default", onClick }: StatTileProps) {
  const brandTone = tone === "brand";
  const content = (
    <CardContent sx={{ p: { xs: 2, sm: 2.5 }, "&:last-child": { pb: { xs: 2, sm: 2.5 } } }}>
      <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 1 }}>
        <Typography variant="overline" sx={{ color: brandTone ? "inherit" : "text.secondary", opacity: brandTone ? 0.9 : 1 }}>
          {label}
        </Typography>
        {Icon ? (
          <Box sx={{ display: "flex", color: brandTone ? "inherit" : "text.secondary" }} aria-hidden>
            <Icon size={18} />
          </Box>
        ) : null}
      </Box>
      <Typography
        variant="h4"
        component="p"
        sx={{
          mt: 0.75,
          fontWeight: 800,
          letterSpacing: "-0.03em",
          fontVariantNumeric: "tabular-nums",
          fontSize: { xs: "1.625rem", sm: "1.875rem" },
        }}
      >
        {value}
      </Typography>
      {hint ? (
        <Typography variant="caption" sx={{ color: brandTone ? "inherit" : "text.secondary", opacity: brandTone ? 0.9 : 1 }}>
          {hint}
        </Typography>
      ) : null}
    </CardContent>
  );

  return (
    <Card
      sx={{
        height: "100%",
        ...(brandTone
          ? { bgcolor: "primary.main", color: "primary.contrastText", borderColor: "primary.main" }
          : null),
      }}
    >
      {onClick ? (
        <CardActionArea onClick={onClick} sx={{ height: "100%" }}>
          {content}
        </CardActionArea>
      ) : (
        content
      )}
    </Card>
  );
}
