import { ArrowRight, Briefcase, MessagesSquare, Search, type LucideIcon } from "lucide-react";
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
    to: "/recruiter/jobs",
    icon: Briefcase,
    title: "Post & manage jobs",
    body: "Publish roles and move candidates through your hiring pipeline.",
    color: "primary.main",
  },
  {
    to: "/recruiter/talent",
    icon: Search,
    title: "Find talent",
    body: "Search verified student profiles by skill, name, or domain.",
    color: "secondary.main",
  },
  {
    to: "/jobs",
    icon: Briefcase,
    title: "Browse all jobs",
    body: "See the full jobs board across companies.",
    color: "warning.main",
  },
  {
    to: "/feed",
    icon: MessagesSquare,
    title: "Community feed",
    body: "Follow what students and mentors are sharing.",
    color: "warning.main",
  },
];

export function RecruiterDashboard(): React.ReactNode {
  return (
    <DashboardShell
      title="Recruiter home"
      description="Post roles, screen candidates, and build your pipeline. Talent search and AI screening expand in later phases."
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
