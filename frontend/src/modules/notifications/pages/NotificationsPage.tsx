import { useEffect, useState } from "react";

import { DashboardShell } from "@bridgelyn/auth";
import {
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  Stack,
  Typography,
} from "@bridgelyn/maya-kit";

import { notificationsApi, type AppNotification } from "../api/notifications";

export function NotificationsPage() {
  const [items, setItems] = useState<AppNotification[]>([]);
  const [loaded, setLoaded] = useState(false);

  const refresh = () =>
    notificationsApi
      .list()
      .then(setItems)
      .catch(() => setItems([]))
      .finally(() => setLoaded(true));

  useEffect(() => {
    void refresh();
  }, []);

  const markAll = async () => {
    await notificationsApi.markAllRead();
    await refresh();
  };

  const hasUnread = items.some((n) => !n.is_read);

  return (
    <DashboardShell title="Notifications" description="Session reminders, reviews, and updates.">
      <Box sx={{ mb: 2, display: "flex", justifyContent: "flex-end" }}>
        <Button variant="secondary" fullWidth={false} disabled={!hasUnread} onClick={() => void markAll()}>
          Mark all read
        </Button>
      </Box>

      {loaded && items.length === 0 ? (
        <Card sx={{ borderStyle: "dashed" }}>
          <CardContent>
            <Typography color="text.secondary" align="center" sx={{ py: 4 }}>
              You're all caught up — no notifications yet.
            </Typography>
          </CardContent>
        </Card>
      ) : null}

      <Stack spacing={1.5}>
        {items.map((n) => (
          <Card
            key={n.id}
            sx={{ borderLeft: 3, borderColor: n.is_read ? "divider" : "primary.main" }}
          >
            <CardContent>
              <Box sx={{ display: "flex", justifyContent: "space-between", gap: 1, flexWrap: "wrap" }}>
                <Typography sx={{ fontWeight: 600 }}>{n.title}</Typography>
                {!n.is_read ? <Chip size="small" color="primary" label="New" /> : null}
              </Box>
              {n.body ? (
                <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                  {n.body}
                </Typography>
              ) : null}
              <Typography variant="caption" color="text.disabled" sx={{ mt: 1, display: "block" }}>
                {new Date(n.created_at).toLocaleString()}
              </Typography>
            </CardContent>
          </Card>
        ))}
      </Stack>
    </DashboardShell>
  );
}
