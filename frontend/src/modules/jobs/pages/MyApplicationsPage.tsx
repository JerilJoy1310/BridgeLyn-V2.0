import { useEffect, useState } from "react";

import { DashboardShell } from "@bridgelyn/auth";
import { Box, Card, CardContent, Chip, Stack, Typography } from "@bridgelyn/maya-kit";

import { APPLICATION_STATUS_COLOR, jobsApi, type JobApplication } from "../api/jobs";

export function MyApplicationsPage() {
  const [apps, setApps] = useState<JobApplication[]>([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    void jobsApi
      .myApplications()
      .then(setApps)
      .catch(() => setApps([]))
      .finally(() => setLoaded(true));
  }, []);

  return (
    <DashboardShell title="My applications" description="Track where each application stands.">
      {loaded && apps.length === 0 ? (
        <Card sx={{ borderStyle: "dashed" }}>
          <CardContent>
            <Typography color="text.secondary" align="center" sx={{ py: 4 }}>
              No applications yet — browse the jobs board to apply.
            </Typography>
          </CardContent>
        </Card>
      ) : null}
      <Stack spacing={1.5}>
        {apps.map((a) => (
          <Card key={a.id}>
            <CardContent>
              <Box sx={{ display: "flex", justifyContent: "space-between", gap: 2, flexWrap: "wrap" }}>
                <Box sx={{ minWidth: 0 }}>
                  <Typography sx={{ fontWeight: 600 }}>{a.job_title}</Typography>
                  <Typography variant="caption" color="text.secondary">
                    Applied {new Date(a.created_at).toLocaleDateString()}
                  </Typography>
                </Box>
                <Chip
                  size="small"
                  color={APPLICATION_STATUS_COLOR[a.status]}
                  label={a.status}
                  variant={a.status === "applied" ? "outlined" : "filled"}
                />
              </Box>
            </CardContent>
          </Card>
        ))}
      </Stack>
    </DashboardShell>
  );
}
