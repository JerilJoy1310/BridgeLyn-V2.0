import { CalendarClock, Mail, ShieldCheck, type LucideIcon } from "lucide-react";

import { DashboardShell, useAppSelector } from "@bridgelyn/auth";
import {
  Box,
  firstName,
  Grid,
  HeroMark,
  HeroPanel,
  PeopleScene,
  RouteTrack,
  SectionCard,
  Stack,
  Stamp,
  Typography,
} from "@bridgelyn/maya-kit";

function Note({ icon: Icon, title, children }: { icon: LucideIcon; title: string; children: React.ReactNode }) {
  return (
    <SectionCard>
      <Box sx={{ display: "flex", gap: 1.75, alignItems: "flex-start" }}>
        <Box
          aria-hidden
          sx={{
            width: 40,
            height: 40,
            borderRadius: "12px",
            bgcolor: "action.selected",
            color: "primary.main",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            flexShrink: 0,
          }}
        >
          <Icon size={20} />
        </Box>
        <Box sx={{ minWidth: 0 }}>
          <Typography component="h2" sx={{ fontWeight: 700 }}>
            {title}
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5, overflowWrap: "anywhere" }}>
            {children}
          </Typography>
        </Box>
      </Box>
    </SectionCard>
  );
}

export function MentorPendingPage(): React.ReactNode {
  const user = useAppSelector((state) => state.auth.user);
  const name = firstName(user?.full_name);

  return (
    <DashboardShell
      title="Application received"
      description="Our team will verify your credentials in 2–5 business days. We'll email once your profile goes live."
    >
      <Stack spacing={2.5}>
        <HeroPanel
          eyebrow="Mentor application"
          title={
            <>
              {name ? `Thanks, ${name}. ` : "Thanks. "}Your application is <HeroMark>in review</HeroMark>
            </>
          }
          description="We check every mentor's background by hand, so students always know who they're talking to. It usually takes 2–5 business days."
          aside={
            <PeopleScene
              seeds={["nisha", "arjun", user?.full_name || user?.email || "mentor", "farah"]}
              label="Mentors on Bridgelyn"
              badge={
                <Stamp tone="ai" onDark tilt={-3}>
                  In review
                </Stamp>
              }
            />
          }
        />

        <SectionCard title="What happens next" icon={ShieldCheck}>
          <RouteTrack
            currentLabel="In review"
            stations={[
              { label: "Application sent", caption: "Done", state: "done" },
              { label: "Credentials check", caption: "2–5 days", state: "current" },
              { label: "Profile goes live", caption: "Email", state: "next" },
              { label: "First student books", caption: "Your hours", state: "next" },
            ]}
          />
        </SectionCard>

        <Grid container spacing={2.5}>
          <Grid size={{ xs: 12, md: 6 }}>
            <Note icon={Mail} title="Watch your inbox">
              We'll write to {user?.email || "your email"} when your profile goes live, or if we need anything else
              from you.
            </Note>
          </Grid>
          <Grid size={{ xs: 12, md: 6 }}>
            <Note icon={CalendarClock} title="Plan your hours">
              Once you're live, add weekly windows on My schedule. Students can only book you inside them.
            </Note>
          </Grid>
        </Grid>
      </Stack>
    </DashboardShell>
  );
}
