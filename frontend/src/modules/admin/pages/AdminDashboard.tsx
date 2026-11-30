import { ArrowRight, BadgeCheck, LifeBuoy, type LucideIcon } from "lucide-react";
import { Link } from "react-router-dom";

import { DashboardShell } from "@bridgelyn/auth";
import { Box, Card, CardContent, Grid, Typography } from "@bridgelyn/maya-kit";
import { NotificationBell } from "@bridgelyn/notifications";

interface Tile {
  to: string;
  icon: LucideIcon;
  title: string;
  body: string;
  color: string;
}

const tiles: Tile[] = [
  {
    to: "/admin/verification",
    icon: BadgeCheck,
    title: "Verification queue",
    body: "Review and decide pending identity, professional, skill, and project verifications.",
    color: "primary.main",
  },
  {
    to: "/admin/support",
    icon: LifeBuoy,
    title: "Support queue",
    body: "Triage and respond to user queries; escalate by priority.",
    color: "secondary.main",
  },
];

export function AdminDashboard(): React.ReactNode {
  return (
    <DashboardShell
      title="Super Admin"
      description="Platform operations. Mentor verification, audit log, and reports expand over time."
    >
      <Box sx={{ mb: 2, display: "flex", justifyContent: "flex-end" }}>
        <NotificationBell />
      </Box>
      <Grid container spacing={2}>
        {tiles.map(({ to, icon: Icon, title, body, color }) => (
          <Grid key={title} size={{ xs: 12, md: 4 }}>
            <Card
              component={Link}
              to={to}
              sx={{
                display: "block",
                height: "100%",
                textDecoration: "none",
                transition: "transform .15s, box-shadow .15s",
                "&:hover": { transform: "translateY(-2px)", boxShadow: 3 },
              }}
            >
              <CardContent>
                <Box sx={{ color }}>
                  <Icon />
                </Box>
                <Typography variant="h6" sx={{ mt: 1.5 }}>
                  {title}
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                  {body}
                </Typography>
                <Box sx={{ mt: 1.5, display: "flex", alignItems: "center", gap: 0.5, fontWeight: 600, fontSize: 14 }}>
                  Open <ArrowRight size={16} />
                </Box>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>
    </DashboardShell>
  );
}
