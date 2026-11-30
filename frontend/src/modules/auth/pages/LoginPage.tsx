import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";

import {
  Alert,
  AuthShell,
  Box,
  Button,
  Field,
  Link as MuiLink,
  Stack,
  Typography,
} from "@bridgelyn/maya-kit";

import { GoogleButton } from "../components/GoogleButton";
import { LinkedInButton } from "../components/LinkedInButton";
import { OAuthDivider } from "../components/OAuthDivider";
import { GOOGLE_BUTTON_VISIBLE, LINKEDIN_BUTTON_VISIBLE } from "../components/socialConfig";
import { LOGIN_PATH, ROLE_HOME, type Portal } from "../routing/portals";
import { loginThunk, verifyTwoFactorThunk } from "../store/authSlice";
import { useAppDispatch, useAppSelector } from "../store/hooks";

const schema = z.object({
  email: z.string().email("Enter a valid email"),
  password: z.string().min(1, "Password is required"),
});

const otpSchema = z.object({
  otp: z
    .string()
    .regex(/^\d{6}$/, "Enter the 6-digit code from your authenticator app"),
});

type LoginInput = z.infer<typeof schema>;
type OtpInput = z.infer<typeof otpSchema>;

interface PortalCopy {
  eyebrow: string;
  title: string;
  subtitle: string;
  social: boolean;
  /** Role for a brand-new account made by a social button on this door. */
  socialRole?: "student" | "mentor" | "recruiter";
  /** Google can't create mentor accounts (mentors are verified via LinkedIn or the application). */
  google?: boolean;
  join?: { prompt: string; label: string; to: string };
}

const COPY: Record<Portal, PortalCopy> = {
  student: {
    eyebrow: "Student sign-in",
    title: "Welcome back",
    subtitle: "Your Talent Passport, roadmap and Jo are waiting.",
    social: true,
    socialRole: "student",
    google: true,
    join: {
      prompt: "New here?",
      label: "Create a student account",
      to: "/register/student",
    },
  },
  mentor: {
    eyebrow: "Mentor sign-in",
    title: "Good to see you",
    subtitle: "Your sessions, mentees and endorsements are waiting.",
    social: true,
    socialRole: "mentor",
    google: false,
    join: {
      prompt: "Want to mentor?",
      label: "Apply to mentor",
      to: "/apply/mentor",
    },
  },
  recruiter: {
    eyebrow: "Recruiter sign-in",
    title: "Hire from proof",
    subtitle: "Your jobs, applicants and verified talent search.",
    social: true,
    socialRole: "recruiter",
    google: true,
    join: {
      prompt: "New recruiter?",
      label: "Create a recruiter account",
      to: "/register/recruiter",
    },
  },
  admin: {
    eyebrow: "Admin sign-in",
    title: "Restricted area",
    subtitle:
      "Password plus your authenticator code. Admins join by invite only.",
    social: false,
  },
};

const PORTAL_NAME: Record<Portal, string> = {
  student: "student",
  mentor: "mentor",
  recruiter: "recruiter",
  admin: "admin",
};

interface LoginPageProps {
  /** Which door this page is. */
  portal: Portal;
}

/**
 * One sign-in page per role (ADR-026): the portal is sent to the API, which
 * refuses accounts that belong to another door and tells us which one.
 */
export function LoginPage({ portal }: LoginPageProps): React.ReactNode {
  const dispatch = useAppDispatch();
  const {
    user,
    status,
    error,
    errorPortal,
    twoFactorPending,
    twoFactorChallenge,
  } = useAppSelector((state) => state.auth);
  const navigate = useNavigate();
  const location = useLocation();
  const copy = COPY[portal];
  // Unconfigured providers render nothing in production, so the block and its
  // divider only show when at least one button will.
  const showGoogle = Boolean(copy.google) && GOOGLE_BUTTON_VISIBLE;

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginInput>({ resolver: zodResolver(schema) });
  const otpForm = useForm<OtpInput>({ resolver: zodResolver(otpSchema) });

  useEffect(() => {
    if (user) {
      const fallback = ROLE_HOME[user.role] ?? "/";
      const target =
        (location.state as { from?: { pathname?: string } } | null)?.from
          ?.pathname ?? fallback;
      navigate(target, { replace: true });
    }
  }, [user, navigate, location]);

  const [oauthError, setOauthError] = useState<string | null>(null);

  const onSubmit = handleSubmit(async (values) => {
    await dispatch(loginThunk({ ...values, portal }));
  });

  const onVerify = otpForm.handleSubmit(async ({ otp }) => {
    if (twoFactorChallenge)
      await dispatch(
        verifyTwoFactorThunk({ challenge: twoFactorChallenge, otp }),
      );
  });

  const wrongDoor =
    errorPortal && errorPortal !== portal ? (
      <Alert severity="warning">
        {error}{" "}
        <MuiLink
          component={Link}
          to={LOGIN_PATH[errorPortal]}
          sx={{ fontWeight: 700 }}
        >
          Go to the {PORTAL_NAME[errorPortal]} sign-in
        </MuiLink>
      </Alert>
    ) : null;

  return (
    <AuthShell
      eyebrow={copy.eyebrow}
      title={twoFactorPending ? "Enter your code" : copy.title}
      subtitle={
        twoFactorPending
          ? "Open your authenticator app and enter the 6-digit code."
          : copy.subtitle
      }
      showPanel={portal !== "admin"}
      footer={
        twoFactorPending || portal === "admin" ? null : (
          <Stack spacing={1} sx={{ textAlign: "center" }}>
            {copy.join ? (
              <Typography variant="body2" color="text.secondary">
                {copy.join.prompt}{" "}
                <MuiLink
                  component={Link}
                  to={copy.join.to}
                  color="primary"
                  underline="hover"
                >
                  {copy.join.label}
                </MuiLink>
              </Typography>
            ) : null}
            <Typography variant="body2" color="text.secondary">
              Not a {PORTAL_NAME[portal]}?{" "}
              <MuiLink
                component={Link}
                to="/login"
                color="inherit"
                underline="hover"
              >
                Choose another sign-in
              </MuiLink>
            </Typography>
          </Stack>
        )
      }
    >
      {twoFactorPending ? (
        <Box component="form" onSubmit={onVerify} noValidate>
          <Stack spacing={2}>
            <Field
              label="Authenticator code"
              inputMode="numeric"
              autoComplete="one-time-code"
              autoFocus
              {...otpForm.register("otp")}
              error={otpForm.formState.errors.otp?.message}
            />
            {error ? <Alert severity="error">{error}</Alert> : null}
            <Button type="submit" loading={otpForm.formState.isSubmitting}>
              Verify and sign in
            </Button>
          </Stack>
        </Box>
      ) : (
        <>
          {copy.social && (showGoogle || LINKEDIN_BUTTON_VISIBLE) ? (
            <>
              <Stack spacing={1.5}>
                {showGoogle ? (
                  <GoogleButton
                    label="signin_with"
                    role={copy.socialRole}
                    onError={setOauthError}
                  />
                ) : null}
                {LINKEDIN_BUTTON_VISIBLE ? (
                  <LinkedInButton
                    label="Sign in with LinkedIn"
                    role={copy.socialRole}
                    onError={setOauthError}
                  />
                ) : null}
                {oauthError ? (
                  <Alert severity="error">{oauthError}</Alert>
                ) : null}
              </Stack>
              <OAuthDivider />
            </>
          ) : null}

          <Box component="form" onSubmit={onSubmit} noValidate>
            <Stack spacing={2}>
              <Field
                label="Email"
                type="email"
                autoComplete="email"
                {...register("email")}
                error={errors.email?.message}
              />
              <Field
                label="Password"
                type="password"
                autoComplete="current-password"
                {...register("password")}
                error={errors.password?.message}
              />
              {wrongDoor ??
                (error ? <Alert severity="error">{error}</Alert> : null)}
              <Button type="submit" loading={status === "loading"}>
                Sign in
              </Button>
            </Stack>
          </Box>
        </>
      )}
    </AuthShell>
  );
}
