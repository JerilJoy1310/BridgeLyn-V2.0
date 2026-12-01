import { useEffect, useState } from "react";
import { Bell, BellOff } from "lucide-react";

import { DashboardShell } from "@bridgelyn/auth";
import { Box, Button, Card, EmptyState, SectionCard, Stack, Typography } from "@bridgelyn/maya-kit";

import { notificationsApi, type AppNotification } from "../api/notifications";

function when(iso: string): string {
  const d = new Date(iso);
  const mins = Math.round((Date.now() - d.getTime()) / 60000);
  if (mins < 1) return "Just now";
  if (mins < 60) return `${mins} min ago`;
  const hours = Math.round(mins / 60);
  if (hours < 24) return `${hours} h ago`;
  return d.toLocaleDateString(undefined, { day: "numeric", month: "short" });
}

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

  const unread = items.filter((n) => !n.is_read).length;

  return (
    <DashboardShell title="Notifications" description="Session reminders, reviews, and updates.">
      {loaded && items.length === 0 ? (
        <Card>
          <EmptyState
            icon={BellOff}
            title="You're all caught up"
            description="Session reminders, reviews, shortlists and verification results show up here."
          />
        </Card>
      ) : (
        <SectionCard
          title="Inbox"
          subtitle={unread > 0 ? `${unread} unread` : "Everything read"}
          icon={Bell}
          flush
          action={
            <Button variant="secondary" fullWidth={false} disabled={unread === 0} onClick={() => void markAll()}>
              Mark all read
            </Button>
          }
        >
          <Stack component="ul" sx={{ listStyle: "none", m: 0, p: 0 }}>
            {items.map((n, i) => (
              <Box
                component="li"
                key={n.id}
                sx={{
                  display: "flex",
                  gap: 1.75,
                  px: { xs: 2.5, sm: 3 },
                  py: 2,
                  borderTop: i === 0 ? 0 : 1,
                  borderColor: "divider",
                  bgcolor: n.is_read ? "transparent" : "action.hover",
                }}
              >
                <Box
                  aria-hidden
                  sx={{
                    width: 36,
                    height: 36,
                    flexShrink: 0,
                    borderRadius: "50%",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    bgcolor: n.is_read ? "action.selected" : "primary.main",
                    color: n.is_read ? "primary.main" : "primary.contrastText",
                  }}
                >
                  <Bell size={16} />
                </Box>
                <Box sx={{ minWidth: 0, flex: 1 }}>
                  <Box sx={{ display: "flex", justifyContent: "space-between", gap: 1.5, flexWrap: "wrap" }}>
                    <Typography sx={{ fontWeight: n.is_read ? 600 : 800 }}>
                      {n.title}
                      {!n.is_read ? (
                        <Box component="span" sx={{ position: "absolute", width: 1, height: 1, overflow: "hidden", clip: "rect(0 0 0 0)" }}>
                          {" "}
                          (unread)
                        </Box>
                      ) : null}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      {when(n.created_at)}
                    </Typography>
                  </Box>
                  {n.body ? (
                    <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                      {n.body}
                    </Typography>
                  ) : null}
                </Box>
              </Box>
            ))}
          </Stack>
        </SectionCard>
      )}
    </DashboardShell>
  );
}
