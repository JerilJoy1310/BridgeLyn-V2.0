import { useState } from "react";
import { useForm } from "react-hook-form";
import { Link, useNavigate } from "react-router-dom";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";

import { recruiterApi } from "../api/recruiter";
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

const schema = z.object({
  full_name: z.string().min(2),
  email: z.string().email(),
  password: z.string().min(10),
  company_name: z.string().min(2),
  company_domain: z.string().min(3),
  company_website: z.string().url().optional().or(z.literal("")),
  title: z.string().optional(),
});

type RecruiterInput = z.infer<typeof schema>;

export function RecruiterRegisterPage(): React.ReactNode {
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RecruiterInput>({ resolver: zodResolver(schema) });

  const onSubmit = handleSubmit(async (values) => {
    setSubmitting(true);
    setError(null);
    try {
      await recruiterApi.register(values);
      navigate("/login/recruiter", { replace: true });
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
      title="Register your company"
      subtitle="Hire from a verified, evidence-based student talent pool."
      footer={
        <Typography variant="body2" color="text.secondary" sx={{ textAlign: "center" }}>
          Already onboard?{" "}
          <MuiLink component={Link} to="/login/recruiter" color="primary" underline="hover">
            Sign in
          </MuiLink>
        </Typography>
      }
    >
      <Box component="form" onSubmit={onSubmit}>
        <Stack spacing={2}>
          <Field
            label="Your name"
            autoComplete="name"
            {...register("full_name")}
            error={errors.full_name?.message}
          />
          <Field
            label="Work email"
            type="email"
            autoComplete="email"
            placeholder="you@yourcompany.com"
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
          <Field
            label="Company name"
            {...register("company_name")}
            error={errors.company_name?.message}
          />
          <Field
            label="Company domain"
            placeholder="yourcompany.com"
            {...register("company_domain")}
            error={errors.company_domain?.message}
          />
          <Field
            label="Company website (optional)"
            type="url"
            placeholder="https://yourcompany.com"
            {...register("company_website")}
            error={errors.company_website?.message}
          />
          <Field
            label="Your role (optional)"
            placeholder="Talent Acquisition Lead"
            {...register("title")}
            error={errors.title?.message}
          />
          {error ? <Alert severity="error">{error}</Alert> : null}
          <Button type="submit" loading={submitting}>
            Create company account
          </Button>
        </Stack>
      </Box>
    </AuthShell>
  );
}
