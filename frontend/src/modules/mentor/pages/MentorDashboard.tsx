import { ArrowRight, CalendarClock } from "lucide-react";
import { Link } from "react-router-dom";

import { DashboardShell } from "@bridgelyn/auth";
import { Box, Card, CardContent, Grid, Typography } from "@bridgelyn/maya-kit";
import { NotificationBell } from "@bridgelyn/notifications";

export function MentorDashboard(): React.ReactNode {
  return (
    <DashboardShell
      title="Mentor home"
      description="Publish your availability and manage session requests. Endorsements and earnings light up in later phases."
    >
      <Box sx={{ mb: 2, display: "flex", justifyContent: "flex-end" }}>
        <NotificationBell />
      </Box>
      <Grid container spacing={2}>
        <Grid size={{ xs: 12, md: 4 }}>
          <Card
            component={Link}
            to="/mentor/sessions"
            sx={{
              display: "block",
              height: "100%",
              textDecoration: "none",
              transition: "transform .15s, box-shadow .15s",
              "&:hover": { transform: "translateY(-2px)", boxShadow: 3 },
            }}
          >
            <CardContent>
              <Box sx={{ color: "primary.main" }}>
                <CalendarClock />
              </Box>
              <Typography variant="h6" sx={{ mt: 1.5 }}>
                My mentoring schedule
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                Set weekly availability and confirm, complete, or decline session requests.
              </Typography>
              <Box sx={{ mt: 1.5, display: "flex", alignItems: "center", gap: 0.5, fontWeight: 600, fontSize: 14 }}>
                Open <ArrowRight size={16} />
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </DashboardShell>
  );
}
