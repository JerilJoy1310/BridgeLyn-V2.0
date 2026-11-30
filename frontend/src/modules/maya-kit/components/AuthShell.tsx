import Box from "@mui/material/Box";
import Paper from "@mui/material/Paper";
import Typography from "@mui/material/Typography";

import { brand, fonts, radius } from "../theme/tokens";
import { BridgeArcs } from "./BridgeArcs";
import { Brand } from "./Brand";
import { AvatarStack } from "./PersonAvatar";
import { Stamp } from "./Stamp";

interface AuthShellProps {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
  /** The deep "proof" panel beside the form from `md` up. Off for the admin door. */
  showPanel?: boolean;
  /** Small label above the form title, e.g. "Mentor sign-in". */
  eyebrow?: string;
}

/**
 * Maya Kit AuthShell — the chrome for every auth-flow page (ADR-020, ADR-025).
 * The form sits on the canvas; from `md` a deep panel beside it carries the
 * promise ("Talent is a proof problem") and three stamps. Built on MUI so it
 * follows the active colour mode. Mobile-first: phones get the form alone.
 */
export function AuthShell({
  title,
  subtitle,
  children,
  footer,
  showPanel = true,
  eyebrow,
}: AuthShellProps): React.ReactNode {
  return (
    <Box
      sx={{
        minHeight: "100vh",
        display: "grid",
        gridTemplateColumns: {
          xs: "minmax(0, 1fr)",
          md: showPanel ? "minmax(0, 1fr) minmax(0, 1fr)" : "minmax(0, 1fr)",
        },
        bgcolor: "background.default",
      }}
    >
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          px: 2,
          py: { xs: 4, sm: 6 },
        }}
      >
        <Box sx={{ width: "100%", maxWidth: 440 }}>
          <Brand subtitle="Connecting Ambition With Experience" align="left" />
          <Paper
            variant="outlined"
            sx={{
              mt: { xs: 3, sm: 4 },
              p: { xs: 3, sm: 4 },
              borderRadius: `${radius.panel}px`,
              borderColor: "divider",
            }}
          >
            {eyebrow ? (
              <Typography
                variant="overline"
                component="p"
                sx={{ color: "primary.main", lineHeight: 1.4, mb: 0.5 }}
              >
                {eyebrow}
              </Typography>
            ) : null}
            <Typography
              variant="h5"
              component="h2"
              sx={{ color: "text.primary" }}
            >
              {title}
            </Typography>
            {subtitle ? (
              <Typography
                variant="body2"
                sx={{ mt: 0.75, color: "text.secondary" }}
              >
                {subtitle}
              </Typography>
            ) : null}
            <Box sx={{ mt: 3 }}>{children}</Box>
            {footer ? (
              <Box sx={{ mt: 3, color: "text.secondary" }}>{footer}</Box>
            ) : null}
          </Paper>
        </Box>
      </Box>

      {showPanel ? (
        <Box
          component="aside"
          aria-label="Why Bridgelyn"
          sx={{
            display: { xs: "none", md: "flex" },
            position: "relative",
            overflow: "hidden",
            flexDirection: "column",
            justifyContent: "space-between",
            gap: 4,
            bgcolor: brand.deep,
            color: brand.white,
            p: { md: 6, lg: 8 },
          }}
        >
          <BridgeArcs
            size={520}
            sx={{ right: -120, top: -40 }}
            opacity={0.14}
          />
          <Typography
            component="p"
            sx={{
              position: "relative",
              fontSize: 12,
              fontWeight: 700,
              letterSpacing: "0.1em",
              color: brand.mutedOnDark,
            }}
          >
            AI-POWERED STUDENT OPERATING SYSTEM
          </Typography>
          <Box sx={{ position: "relative" }}>
            <Typography
              component="p"
              sx={{
                fontFamily: fonts.display,
                fontWeight: 800,
                fontSize: { md: 42, lg: 54 },
                lineHeight: 1.04,
                letterSpacing: "-0.035em",
                maxWidth: 560,
              }}
            >
              Talent is a{" "}
              <Box component="span" sx={{ color: brand.proof }}>
                proof
              </Box>{" "}
              problem, not a pedigree one.
            </Typography>
            <Typography
              sx={{
                mt: 2.5,
                color: brand.mutedOnDark,
                maxWidth: 440,
                fontSize: 16,
                lineHeight: 1.6,
              }}
            >
              Verified profiles. Agentic guidance. Real mentors. Evidence-based
              hiring.
            </Typography>
          </Box>
          <Box
            sx={{
              position: "relative",
              display: "flex",
              flexDirection: "column",
              gap: 2.5,
            }}
          >
            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                gap: 2,
                flexWrap: "wrap",
              }}
            >
              <AvatarStack
                seeds={["bl-20", "bl-11", "bl-4", "bl-8", "bl-2"]}
                size={48}
              />
              <Typography
                sx={{
                  color: brand.mutedOnDark,
                  fontSize: 14,
                  fontWeight: 600,
                  maxWidth: 260,
                }}
              >
                Students, mentors and recruiters meet on proof.
              </Typography>
            </Box>
            <Box sx={{ display: "flex", gap: 1.25, flexWrap: "wrap" }}>
              <Stamp tone="proof" onDark tilt={-3} size="md">
                Verified skills
              </Stamp>
              <Stamp tone="ai" onDark tilt={2} size="md">
                Mentor endorsed
              </Stamp>
              <Stamp tone="outline" onDark tilt={-1} size="md">
                ATS-ready résumé
              </Stamp>
            </Box>
          </Box>
        </Box>
      ) : null}
    </Box>
  );
}
