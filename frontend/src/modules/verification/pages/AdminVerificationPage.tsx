import { useEffect, useState } from "react";

import { DashboardShell } from "@bridgelyn/auth";
import {
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  Link,
  Stack,
  Typography,
} from "@bridgelyn/maya-kit";

import { verificationApi, type VerificationRequest } from "../api/verification";

export function AdminVerificationPage() {
  const [queue, setQueue] = useState<VerificationRequest[]>([]);
  const [loaded, setLoaded] = useState(false);

  const refresh = () =>
    verificationApi
      .adminQueue()
      .then(setQueue)
      .catch(() => setQueue([]))
      .finally(() => setLoaded(true));

  useEffect(() => {
    void refresh();
  }, []);

  const decide = async (id: string, approve: boolean) => {
    await verificationApi.decide(id, approve);
    setQueue((prev) => prev.filter((r) => r.id !== id));
  };

  return (
    <DashboardShell
      title="Verification queue"
      description="Review and decide pending verification requests."
    >
      {loaded && queue.length === 0 ? (
        <Card sx={{ borderStyle: "dashed" }}>
          <CardContent>
            <Typography color="text.secondary" align="center" sx={{ py: 4 }}>
              Nothing pending — the queue is clear.
            </Typography>
          </CardContent>
        </Card>
      ) : null}
      <Stack spacing={1.5}>
        {queue.map((r) => (
          <Card key={r.id}>
            <CardContent>
              <Box sx={{ display: "flex", justifyContent: "space-between", gap: 2, flexWrap: "wrap" }}>
                <Box sx={{ minWidth: 0 }}>
                  <Typography sx={{ fontWeight: 600 }}>
                    {r.user_name || "User"} · <Chip size="small" label={r.kind} sx={{ ml: 0.5 }} />
                  </Typography>
                  {r.subject ? (
                    <Typography variant="body2" sx={{ mt: 0.5 }}>
                      {r.subject}
                    </Typography>
                  ) : null}
                  {r.note ? (
                    <Typography variant="caption" color="text.secondary" sx={{ display: "block" }}>
                      {r.note}
                    </Typography>
                  ) : null}
                  {r.evidence_url ? (
                    <Link href={r.evidence_url} target="_blank" rel="noreferrer" sx={{ fontSize: 13 }}>
                      Evidence ↗
                    </Link>
                  ) : null}
                </Box>
                <Box sx={{ display: "flex", gap: 1, alignItems: "flex-start" }}>
                  <Button fullWidth={false} onClick={() => void decide(r.id, true)}>
                    Approve
                  </Button>
                  <Button variant="secondary" fullWidth={false} onClick={() => void decide(r.id, false)}>
                    Reject
                  </Button>
                </Box>
              </Box>
            </CardContent>
          </Card>
        ))}
      </Stack>
    </DashboardShell>
  );
}
