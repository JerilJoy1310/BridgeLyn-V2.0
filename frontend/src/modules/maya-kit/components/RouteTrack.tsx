import { Check, Flag } from "lucide-react";

import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import useMediaQuery from "@mui/material/useMediaQuery";
import { useTheme } from "@mui/material/styles";

import { brand, semantic } from "../theme/tokens";

export type RouteStationState = "done" | "current" | "next";

export interface RouteStation {
  label: string;
  /** Short mono caption above the stop, e.g. "W1" or "2 wk". */
  caption?: string;
  state: RouteStationState;
}

export interface RouteTrackProps {
  stations: RouteStation[];
  /** Text for the current-stop tag. */
  currentLabel?: string;
}

const STATION_W = 120;

/**
 * Maya Kit RouteTrack (ADR-025) — a roadmap drawn as a metro line: done stops
 * in the action colour, the current stop ringed in Jo's colour, the rest dashed. Horizontal from
 * `sm`, a vertical list on phones. Presentational: pass real milestones only.
 */
export function RouteTrack({ stations, currentLabel = "You are here" }: RouteTrackProps) {
  const theme = useTheme();
  const s = semantic[theme.palette.mode];
  const horizontal = useMediaQuery(theme.breakpoints.up("sm"), { noSsr: true });
  const lastReached = stations.reduce((acc, st, i) => (st.state === "next" ? acc : i), -1);
  const n = stations.length;
  if (n === 0) return null;

  const dot = (st: RouteStation, i: number) => {
    const isLast = i === n - 1;
    if (st.state === "done")
      return (
        <Box sx={{ width: 22, height: 22, borderRadius: "50%", bgcolor: s.primary, display: "grid", placeItems: "center" }}>
          <Check size={12} strokeWidth={3.5} color={s.onPrimary} aria-hidden />
        </Box>
      );
    if (st.state === "current")
      return (
        <Box sx={{ width: 26, height: 26, borderRadius: "50%", bgcolor: s.surface, border: `3px solid ${s.secondary}`, boxShadow: `0 0 0 5px ${s.secondarySoft}`, display: "grid", placeItems: "center", boxSizing: "border-box" }}>
          <Box sx={{ width: 10, height: 10, borderRadius: "50%", bgcolor: s.secondary }} />
        </Box>
      );
    if (isLast)
      return (
        <Box sx={{ width: 22, height: 22, borderRadius: "6px", bgcolor: s.text, display: "grid", placeItems: "center" }}>
          <Flag size={12} strokeWidth={2.5} color={theme.palette.mode === "light" ? brand.proof : brand.ink} aria-hidden />
        </Box>
      );
    return <Box sx={{ width: 22, height: 22, borderRadius: "50%", bgcolor: s.surface, border: `2px solid ${s.border}`, boxSizing: "border-box" }} />;
  };

  const stateText = (st: RouteStation) => (st.state === "done" ? "done" : st.state === "current" ? "current stop" : "upcoming");

  if (!horizontal) {
    return (
      <Box component="ol" sx={{ listStyle: "none", m: 0, p: 0, position: "relative" }}>
        {stations.map((st, i) => (
          <Box
            component="li"
            key={`${st.label}-${i}`}
            aria-current={st.state === "current" ? "step" : undefined}
            sx={{ position: "relative", display: "flex", gap: 1.75, pb: i === n - 1 ? 0 : 2.25 }}
          >
            {i < n - 1 ? (
              <Box
                aria-hidden
                sx={{
                  position: "absolute",
                  left: 13,
                  top: 26,
                  bottom: 0,
                  borderLeft: i < lastReached ? `3px solid ${s.primary}` : `2px dashed ${s.border}`,
                  ml: i < lastReached ? "-1.5px" : "-1px",
                }}
              />
            ) : null}
            <Box sx={{ width: 26, display: "grid", placeItems: "center", flexShrink: 0 }}>{dot(st, i)}</Box>
            <Box sx={{ minWidth: 0, pt: 0.25 }}>
              <Typography sx={{ fontSize: 14, fontWeight: st.state === "current" ? 700 : 500, color: st.state === "next" ? "text.secondary" : "text.primary" }}>
                {st.label}
                <Box component="span" sx={{ position: "absolute", width: 1, height: 1, overflow: "hidden", clip: "rect(0 0 0 0)" }}>
                  {` (${stateText(st)})`}
                </Box>
              </Typography>
              {st.caption || st.state === "current" ? (
                <Typography sx={{ fontSize: 11.5, fontWeight: 700, letterSpacing: "0.04em", color: st.state === "current" ? s.secondary : "text.secondary", mt: 0.25 }}>
                  {st.state === "current" ? currentLabel.toUpperCase() : st.caption}
                </Typography>
              ) : null}
            </Box>
          </Box>
        ))}
      </Box>
    );
  }

  const span = `(100% - ${STATION_W}px)`;
  const reachedFraction = n > 1 ? Math.max(0, lastReached) / (n - 1) : 0;
  return (
    <Box sx={{ overflowX: "auto", pb: 0.5 }}>
      <Box component="ol" sx={{ position: "relative", listStyle: "none", m: 0, p: 0, minWidth: n * STATION_W, display: "flex", justifyContent: "space-between" }}>
        <Box
          component="li"
          aria-hidden
          sx={{ position: "absolute", top: 35.5, left: STATION_W / 2, width: `calc(${span} * ${reachedFraction})`, height: 3, bgcolor: s.primary, borderRadius: 2 }}
        />
        <Box
          component="li"
          aria-hidden
          sx={{ position: "absolute", top: 36, left: `calc(${STATION_W / 2}px + ${span} * ${reachedFraction})`, right: STATION_W / 2, borderTop: `2px dashed ${s.border}` }}
        />
        {stations.map((st, i) => (
          <Box
            component="li"
            key={`${st.label}-${i}`}
            aria-current={st.state === "current" ? "step" : undefined}
            sx={{ position: "relative", width: STATION_W, display: "flex", flexDirection: "column", alignItems: "center", textAlign: "center" }}
          >
            {st.state === "current" ? (
              <Box sx={{ height: 16, px: 0.9, borderRadius: 999, bgcolor: s.secondary, color: s.onSecondary, fontSize: 10, fontWeight: 700, lineHeight: "16px", letterSpacing: "0.04em", whiteSpace: "nowrap" }}>
                {currentLabel.toUpperCase()}
              </Box>
            ) : (
              <Typography component="span" sx={{ height: 16, fontSize: 11, fontWeight: 700, color: "text.secondary", lineHeight: "16px" }}>
                {st.caption ?? ""}
              </Typography>
            )}
            <Box sx={{ mt: 1, height: 26, display: "grid", placeItems: "center" }}>{dot(st, i)}</Box>
            <Typography sx={{ mt: 0.75, px: 0.5, fontSize: 13, lineHeight: 1.3, fontWeight: st.state === "current" ? 700 : 500, color: st.state === "next" ? "text.secondary" : "text.primary" }}>
              {st.label}
              <Box component="span" sx={{ position: "absolute", width: 1, height: 1, overflow: "hidden", clip: "rect(0 0 0 0)" }}>
                {` (${stateText(st)})`}
              </Box>
            </Typography>
          </Box>
        ))}
      </Box>
    </Box>
  );
}
