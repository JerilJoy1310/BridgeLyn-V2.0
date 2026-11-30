import { useState } from "react";
import { useForm } from "react-hook-form";
import { Link, useNavigate } from "react-router-dom";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";

import { authApi } from "@bridgelyn/auth";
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
import { GOOGLE_BUTTON_VISIBLE, GoogleButton, OAuthDivider } from "@bridgelyn/auth";

const schema = z.object({
  full_name: z.string().min(2, "Tell us your name"),
  email: z.string().email("Enter a valid email"),
  password: z
    .string()
    .min(10, "Use at least 10 characters")
    .regex(/[a-zA-Z]/, "Include a letter")
    .regex(/[0-9]/, "Include a number"),
});

type StudentInput = z.infer<typeof schema>;

export function StudentRegisterPage(): React.ReactNode {
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<StudentInput>({ resolver: zodResolver(schema) });

  const onSubmit = handleSubmit(async (values) => {
    setSubmitting(true);
    setError(null);
    try {
      await authApi.registerStudent(values);
      navigate("/login/student", { replace: true });
    } catch (err) {
      const message =
        err && typeof err === "object" && "response" in err
          ? JSON.stringify((err as { response?: { data?: unknown } }).response?.data ?? err)
          : "Registration failed";
      setError(message);
    } finally {
      setSubmitting(false);
    }
  });

  return (
    <AuthShell
      title="Create your student account"
      subtitle="Build your verified profile and connect with industry mentors."
      footer={
        <Typography variant="body2" color="text.secondary" sx={{ textAlign: "center" }}>
          Already on Bridgelyn?{" "}
          <MuiLink component={Link} to="/login/student" color="primary" underline="hover">
            Sign in
          </MuiLink>
        </Typography>
      }
    >
      {GOOGLE_BUTTON_VISIBLE ? (
        <>
          <Stack spacing={1.5}>
            <GoogleButton role="student" label="signup_with" onError={setError} />
          </Stack>
          <OAuthDivider />
        </>
      ) : null}
      <Box component="form" onSubmit={onSubmit}>
        <Stack spacing={2}>
          <Field
            label="Full name"
            autoComplete="name"
            {...register("full_name")}
            error={errors.full_name?.message}
          />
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
            autoComplete="new-password"
            {...register("password")}
            error={errors.password?.message}
          />
          {error ? <Alert severity="error">{error}</Alert> : null}
          <Button type="submit" loading={submitting}>
            Create account
          </Button>
        </Stack>
      </Box>
    </AuthShell>
  );
}
