import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";

import { Alert, AuthShell, Box, Button, Field, Link as MuiLink, Stack, Typography } from "@bridgelyn/maya-kit";

import { GoogleButton } from "../components/GoogleButton";
import { LinkedInButton } from "../components/LinkedInButton";
import { OAuthDivider } from "../components/OAuthDivider";
import { loginThunk } from "../store/authSlice";
import { useAppDispatch, useAppSelector } from "../store/hooks";

const schema = z.object({
  email: z.string().email("Enter a valid email"),
  password: z.string().min(1, "Password is required"),
});

type LoginInput = z.infer<typeof schema>;

const ROLE_HOME: Record<string, string> = {
  student: "/student/dashboard",
  mentor: "/mentor/dashboard",
  recruiter: "/recruiter/dashboard",
  super_admin: "/admin/dashboard",
};

export function LoginPage(): React.ReactNode {
  const dispatch = useAppDispatch();
  const { user, status, error } = useAppSelector((state) => state.auth);
  const navigate = useNavigate();
  const location = useLocation();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginInput>({ resolver: zodResolver(schema) });

  useEffect(() => {
    if (user) {
      const fallback = ROLE_HOME[user.role] ?? "/";
      const target =
        ((location.state as { from?: { pathname?: string } } | null)?.from?.pathname) ??
        fallback;
      navigate(target, { replace: true });
    }
  }, [user, navigate, location]);

  const [oauthError, setOauthError] = useState<string | null>(null);

  const onSubmit = handleSubmit(async (values) => {
    await dispatch(loginThunk(values));
  });

  return (
    <AuthShell
      title="Sign in"
      subtitle="Welcome back to your operating system for growth."
      footer={
        <Stack spacing={1} sx={{ textAlign: "center" }}>
          <Typography variant="body2" color="text.secondary">
            New student?{" "}
            <MuiLink component={Link} to="/register/student" color="primary" underline="hover">
              Create an account
            </MuiLink>
          </Typography>
          <Typography variant="body2" color="text.secondary">
            <MuiLink component={Link} to="/register/recruiter" color="inherit" underline="hover">
              Register as a recruiter
            </MuiLink>{" "}
            ·{" "}
            <MuiLink component={Link} to="/apply/mentor" color="inherit" underline="hover">
              Apply as a mentor
            </MuiLink>
          </Typography>
        </Stack>
      }
    >
      <Stack spacing={1.5}>
        <GoogleButton label="signin_with" onError={setOauthError} />
        <LinkedInButton label="Sign in with LinkedIn" onError={setOauthError} />
        {oauthError ? <Alert severity="error">{oauthError}</Alert> : null}
      </Stack>

      <OAuthDivider />

      <Box component="form" onSubmit={onSubmit}>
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
          {error ? <Alert severity="error">{error}</Alert> : null}
          <Button type="submit" loading={status === "loading"}>
            Sign in
          </Button>
        </Stack>
      </Box>
    </AuthShell>
  );
}
