import { useEffect, useState } from "react";
import { Trophy } from "lucide-react";

import { DashboardShell } from "@bridgelyn/auth";
import {
  Alert,
  Box,
  Card,
  CardContent,
  Chip,
  EmptyState,
  Grid,
  HeroMark,
  HeroPanel,
  PeopleScene,
  PersonAvatar,
  SectionCard,
  Stack,
  Stamp,
  Typography,
  brand,
} from "@bridgelyn/maya-kit";

import { gamificationApi, type LeaderboardEntry } from "../api/gamification";

const PLACE = {
  1: { bg: brand.proof, fg: brand.ink, label: "1st" },
  2: { bg: brand.mist, fg: brand.ink, label: "2nd" },
  3: { bg: brand.proof50, fg: brand.proofText, label: "3rd" },
} as const;

const ROLE_LABEL: Record<string, string> = {
  student: "Student",
  mentor: "Mentor",
  recruiter: "Recruiter",
};

function RankBadge({ rank }: { rank: number }) {
  const place = PLACE[rank as 1 | 2 | 3];
  return (
    <Box
      sx={{
        width: 34,
        height: 34,
        flexShrink: 0,
        borderRadius: "50%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontWeight: 800,
        fontSize: 13,
        fontVariantNumeric: "tabular-nums",
        bgcolor: place ? place.bg : "action.selected",
        color: place ? place.fg : "text.primary",
      }}
    >
      {rank}
    </Box>
  );
}

export function LeaderboardPage() {
  const [rows, setRows] = useState<LeaderboardEntry[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    void gamificationApi
      .leaderboard()
      .then(setRows)
      .catch(() => {
        setRows([]);
        setError("We couldn't load the leaderboard. Refresh to try again.");
      });
  }, []);

  const podium = (rows ?? []).slice(0, 3);
  const rest = (rows ?? []).slice(3);

  return (
    <DashboardShell
      title="Leaderboard"
      description="Earn XP by attending mentor sessions, leaving reviews, and staying active."
    >
      <Stack spacing={2.5}>
        <HeroPanel
          eyebrow="XP and levels"
          title={
            <>
              Proof, <HeroMark>counted</HeroMark>
            </>
          }
          description="XP comes from mentor sessions, reviews, verified skills and shipped projects. Every 500 XP is a new level."
          stats={[
            { label: "On the board", value: rows ? rows.length : null },
            {
              label: "Top XP",
              value:
                rows && rows[0]
                  ? rows[0].total_xp.toLocaleString()
                  : rows
                    ? 0
                    : null,
            },
            {
              label: "Top level",
              value: rows && rows[0] ? rows[0].level : rows ? 0 : null,
            },
          ]}
          loading={rows === null}
          aside={
            <PeopleScene
              seeds={podium.map((r) => r.full_name || String(r.rank)).concat(["ananya", "rahul", "meera"]).slice(0, 3)}
              badge={
                <Stamp tone="proof" onDark tilt={-3}>
                  Top XP
                </Stamp>
              }
            />
          }
        />

        {error ? <Alert severity="error">{error}</Alert> : null}

        {rows !== null && rows.length === 0 && !error ? (
          <Card>
            <EmptyState
              icon={Trophy}
              title="No XP earned yet"
              description="Complete a mentor session, verify a skill or ship a project to get on the board."
            />
          </Card>
        ) : null}

        {podium.length > 0 ? (
          <Grid
            container
            spacing={2}
            component="ol"
            sx={{ listStyle: "none", m: 0, p: 0 }}
          >
            {podium.map((row) => {
              const place = PLACE[row.rank as 1 | 2 | 3];
              return (
                <Grid
                  key={`${row.rank}-${row.full_name}`}
                  size={{ xs: 12, sm: 4 }}
                  component="li"
                >
                  <Card
                    sx={{
                      height: "100%",
                      borderColor: row.rank === 1 ? brand.proof : undefined,
                      borderWidth: row.rank === 1 ? 2 : 1,
                    }}
                  >
                    <CardContent sx={{ textAlign: "center", p: 3 }}>
                      <Box
                        sx={{ display: "inline-flex", position: "relative" }}
                      >
                        <PersonAvatar
                          seed={row.full_name || String(row.rank)}
                          size={72}
                        />
                        <Box
                          sx={{
                            position: "absolute",
                            right: -6,
                            bottom: -4,
                            px: 1,
                            py: 0.25,
                            borderRadius: "999px",
                            fontSize: 12,
                            fontWeight: 800,
                            bgcolor: place?.bg,
                            color: place?.fg,
                            border: 2,
                            borderColor: "background.paper",
                          }}
                        >
                          {place?.label}
                        </Box>
                      </Box>
                      <Typography sx={{ mt: 1.5, fontWeight: 700 }} noWrap>
                        {row.full_name || "Bridgelyn member"}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        {ROLE_LABEL[row.role] ?? row.role}
                      </Typography>
                      <Typography
                        sx={{
                          mt: 1,
                          fontSize: 26,
                          fontWeight: 800,
                          letterSpacing: "-0.03em",
                          fontVariantNumeric: "tabular-nums",
                        }}
                      >
                        {row.total_xp.toLocaleString()}
                        <Typography
                          component="span"
                          variant="body2"
                          color="text.secondary"
                          sx={{ ml: 0.5, fontWeight: 600 }}
                        >
                          XP
                        </Typography>
                      </Typography>
                      <Chip
                        size="small"
                        variant="outlined"
                        label={`Level ${row.level}`}
                        sx={{ mt: 0.5 }}
                      />
                    </CardContent>
                  </Card>
                </Grid>
              );
            })}
          </Grid>
        ) : null}

        {rest.length > 0 ? (
          <SectionCard title="Everyone else" icon={Trophy} flush>
            <Stack
              component="ol"
              start={4}
              sx={{ listStyle: "none", m: 0, p: 0 }}
            >
              {rest.map((row, i) => (
                <Box
                  component="li"
                  key={`${row.rank}-${row.full_name}`}
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    gap: 1.75,
                    px: { xs: 2.5, sm: 3 },
                    py: 1.5,
                    borderTop: i === 0 ? 0 : 1,
                    borderColor: "divider",
                  }}
                >
                  <RankBadge rank={row.rank} />
                  <PersonAvatar
                    seed={row.full_name || String(row.rank)}
                    size={40}
                  />
                  <Box sx={{ minWidth: 0, flex: 1 }}>
                    <Typography sx={{ fontWeight: 600 }} noWrap>
                      {row.full_name || "Bridgelyn member"}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      {ROLE_LABEL[row.role] ?? row.role} · Level {row.level}
                    </Typography>
                  </Box>
                  <Typography
                    sx={{ fontWeight: 800, fontVariantNumeric: "tabular-nums" }}
                  >
                    {row.total_xp.toLocaleString()} XP
                  </Typography>
                </Box>
              ))}
            </Stack>
          </SectionCard>
        ) : null}
      </Stack>
    </DashboardShell>
  );
}
