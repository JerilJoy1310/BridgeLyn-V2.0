import { useEffect, useState } from "react";

import { DashboardShell } from "@bridgelyn/auth";
import {
  Avatar,
  Box,
  Card,
  CardContent,
  Chip,
  Stack,
  Typography,
} from "@bridgelyn/maya-kit";

import { gamificationApi, type LeaderboardEntry } from "../api/gamification";

const MEDALS: Record<number, string> = { 1: "🥇", 2: "🥈", 3: "🥉" };

export function LeaderboardPage() {
  const [rows, setRows] = useState<LeaderboardEntry[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    void gamificationApi
      .leaderboard()
      .then(setRows)
      .catch(() => setError("Couldn't load the leaderboard."));
  }, []);

  return (
    <DashboardShell
      title="Leaderboard"
      description="Earn XP by attending mentor sessions, leaving reviews, and staying active."
    >
      {error ? <Typography color="error.main">{error}</Typography> : null}
      {rows && rows.length === 0 ? (
        <Card sx={{ borderStyle: "dashed" }}>
          <CardContent>
            <Typography color="text.secondary" align="center" sx={{ py: 4 }}>
              No XP earned yet — complete a session to get on the board.
            </Typography>
          </CardContent>
        </Card>
      ) : null}
      <Stack spacing={1.5}>
        {rows?.map((row) => (
          <Card key={`${row.rank}-${row.full_name}`}>
            <CardContent
              sx={{ display: "flex", alignItems: "center", gap: 2, "&:last-child": { pb: 2 } }}
            >
              <Typography variant="h6" sx={{ width: 40, textAlign: "center" }}>
                {MEDALS[row.rank] ?? row.rank}
              </Typography>
              <Avatar sx={{ bgcolor: "primary.main" }}>
                {(row.full_name || "?").charAt(0).toUpperCase()}
              </Avatar>
              <Box sx={{ minWidth: 0, flex: 1 }}>
                <Typography sx={{ fontWeight: 600 }} noWrap>
                  {row.full_name || "Bridgelyn member"}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  {row.role?.replace("_", " ")}
                </Typography>
              </Box>
              <Box sx={{ textAlign: "right" }}>
                <Typography sx={{ fontWeight: 700 }}>{row.total_xp} XP</Typography>
                <Chip size="small" variant="outlined" label={`Lvl ${row.level}`} />
              </Box>
            </CardContent>
          </Card>
        ))}
      </Stack>
    </DashboardShell>
  );
}
