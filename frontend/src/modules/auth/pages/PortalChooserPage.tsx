import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";

import {
  AuthShell,
  AvatarStack,
  Box,
  Stack,
  Typography,
} from "@bridgelyn/maya-kit";

import { LOGIN_PATH } from "../routing/portals";

const DOORS = [
  {
    portal: "student",
    title: "I'm a student",
    line: "Your passport, roadmap and Jo",
    faces: ["bl-20", "bl-4", "bl-8"],
  },
  {
    portal: "mentor",
    title: "I'm a mentor",
    line: "Sessions, mentees and endorsements",
    faces: ["bl-11", "bl-31"],
  },
  {
    portal: "recruiter",
    title: "I'm a recruiter",
    line: "Jobs, applicants and verified talent",
    faces: ["bl-2", "bl-26"],
  },
] as const;

/** `/login` — pick your door. The admin door is deliberately not listed. */
export function PortalChooserPage(): React.ReactNode {
  return (
    <AuthShell
      eyebrow="Sign in"
      title="Who's signing in?"
      subtitle="Each of us has our own door into Bridgelyn."
    >
      <Stack
        component="ul"
        spacing={1.5}
        sx={{ listStyle: "none", m: 0, p: 0 }}
      >
        {DOORS.map((d) => (
          <Box component="li" key={d.portal}>
            <Box
              component={Link}
              to={LOGIN_PATH[d.portal]}
              sx={{
                display: "flex",
                alignItems: "center",
                gap: 2,
                minHeight: 72,
                px: 2,
                py: 1.5,
                borderRadius: 3,
                border: 1,
                borderColor: "divider",
                bgcolor: "background.paper",
                color: "text.primary",
                textDecoration: "none",
                transition: "border-color 150ms, transform 150ms",
                "&:hover": {
                  borderColor: "text.primary",
                  transform: "translateY(-1px)",
                },
                "&:focus-visible": {
                  outline: "2px solid",
                  outlineColor: "secondary.main",
                  outlineOffset: 2,
                },
              }}
            >
              <AvatarStack seeds={[...d.faces]} size={40} />
              <Box sx={{ minWidth: 0, flex: 1 }}>
                <Typography sx={{ fontWeight: 800, fontSize: 16 }}>
                  {d.title}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {d.line}
                </Typography>
              </Box>
              <ArrowRight size={18} aria-hidden />
            </Box>
          </Box>
        ))}
      </Stack>
      <Typography
        variant="body2"
        color="text.secondary"
        sx={{ mt: 3, textAlign: "center" }}
      >
        New to Bridgelyn?{" "}
        <Box
          component={Link}
          to="/register/student"
          sx={{ color: "primary.main", fontWeight: 700 }}
        >
          Create a student account
        </Box>
      </Typography>
    </AuthShell>
  );
}
