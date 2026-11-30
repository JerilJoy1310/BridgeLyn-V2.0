import { useEffect, useState } from "react";

import { Box, Card, CardContent, Chip, LinearProgress, Typography } from "@bridgelyn/maya-kit";

import { gamificationApi, type MyXP } from "../api/gamification";

/**
 * Compact XP summary for a dashboard tile — level, total XP, rank, and progress
 * to the next level. Self-fetches; renders nothing until loaded.
 */
export function XPTile() {
  const [xp, setXp] = useState<MyXP | null>(null);

  useEffect(() => {
    void gamificationApi
      .me()
      .then(setXp)
      .catch(() => setXp(null));
  }, []);

  if (!xp) return null;

  const span = xp.xp_to_next_level;
  const progress =
    span === null ? 100 : Math.min(100, Math.round((xp.total_xp / (xp.total_xp + span)) * 100));

  return (
    <Card>
      <CardContent>
        <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 1 }}>
          <Typography variant="overline" color="text.secondary">
            Your progress
          </Typography>
          <Chip size="small" color="primary" label={`Level ${xp.level}`} />
        </Box>
        <Typography variant="h4" sx={{ mt: 0.5, fontWeight: 700 }}>
          {xp.total_xp} XP
        </Typography>
        <Typography variant="caption" color="text.secondary">
          Rank #{xp.rank}
          {span !== null ? ` · ${span} XP to level ${xp.level + 1}` : " · max level"}
        </Typography>
        <LinearProgress
          variant="determinate"
          value={progress}
          sx={{ mt: 1.5, height: 8, borderRadius: 4 }}
        />
      </CardContent>
    </Card>
  );
}
