import { useEffect, useState } from "react";
import { BadgeCheck, GraduationCap } from "lucide-react";

import { DashboardShell } from "@bridgelyn/auth";
import {
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  FormControlLabel,
  Stack,
  Switch,
  TextField,
  Typography,
} from "@bridgelyn/maya-kit";

import { discoveryApi, type Candidate } from "../api/discovery";

export function TalentSearchPage() {
  const [results, setResults] = useState<Candidate[]>([]);
  const [q, setQ] = useState("");
  const [skill, setSkill] = useState("");
  const [verified, setVerified] = useState(false);
  const [loaded, setLoaded] = useState(false);

  const search = () =>
    discoveryApi
      .search({ q: q.trim(), skill: skill.trim(), verified })
      .then(setResults)
      .catch(() => setResults([]))
      .finally(() => setLoaded(true));

  useEffect(() => {
    void search();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Opening a candidate records a profile view (server-side).
  const open = (userId: string) => void discoveryApi.candidate(userId);

  return (
    <DashboardShell
      title="Find talent"
      description="Search verified student profiles by skill, name, or domain."
    >
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Stack spacing={2}>
            <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap" }}>
              <TextField
                label="Search name or institution"
                value={q}
                onChange={(e) => setQ(e.target.value)}
                sx={{ flex: 1, minWidth: 220 }}
              />
              <TextField
                label="Skill"
                value={skill}
                onChange={(e) => setSkill(e.target.value)}
                sx={{ minWidth: 160 }}
              />
            </Box>
            <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <FormControlLabel
                control={<Switch checked={verified} onChange={(e) => setVerified(e.target.checked)} />}
                label="Verified only"
              />
              <Button fullWidth={false} onClick={() => void search()}>
                Search
              </Button>
            </Box>
          </Stack>
        </CardContent>
      </Card>

      {loaded && results.length === 0 ? (
        <Card sx={{ borderStyle: "dashed" }}>
          <CardContent>
            <Typography color="text.secondary" align="center" sx={{ py: 4 }}>
              No candidates match your search.
            </Typography>
          </CardContent>
        </Card>
      ) : null}

      <Stack spacing={1.5}>
        {results.map((c) => (
          <Card key={c.user_id} onClick={() => open(c.user_id)} sx={{ cursor: "pointer" }}>
            <CardContent>
              <Box sx={{ display: "flex", justifyContent: "space-between", gap: 2, flexWrap: "wrap" }}>
                <Box sx={{ minWidth: 0 }}>
                  <Typography variant="h6" sx={{ fontWeight: 700, display: "flex", alignItems: "center", gap: 0.75 }}>
                    {c.full_name || "Candidate"}
                    {c.badges.length > 0 ? <BadgeCheck size={18} color="var(--mui-palette-success-main, #2e7d32)" /> : null}
                  </Typography>
                  {c.institution ? (
                    <Typography variant="caption" color="text.secondary" sx={{ display: "inline-flex", alignItems: "center", gap: 0.4 }}>
                      <GraduationCap size={14} /> {c.institution}
                      {c.graduation_year ? ` · ${c.graduation_year}` : ""}
                    </Typography>
                  ) : null}
                </Box>
                <Box sx={{ textAlign: "right" }}>
                  <Typography variant="caption" color="text.secondary">
                    {c.reputation_score} rep · {c.xp} XP
                  </Typography>
                </Box>
              </Box>
              {c.skills.length > 0 ? (
                <Box sx={{ mt: 1, display: "flex", flexWrap: "wrap", gap: 0.75 }}>
                  {c.skills.slice(0, 10).map((s) => (
                    <Chip key={s} size="small" variant="outlined" label={s} />
                  ))}
                </Box>
              ) : null}
              {c.badges.length > 0 ? (
                <Box sx={{ mt: 1, display: "flex", flexWrap: "wrap", gap: 0.75 }}>
                  {c.badges.map((b) => (
                    <Chip key={b} size="small" color="success" label={`${b} verified`} />
                  ))}
                </Box>
              ) : null}
            </CardContent>
          </Card>
        ))}
      </Stack>
    </DashboardShell>
  );
}
