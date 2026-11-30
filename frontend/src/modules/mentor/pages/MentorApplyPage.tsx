import { useState } from "react";
import { useForm } from "react-hook-form";
import { Link, useNavigate } from "react-router-dom";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";

import { mentorApi } from "../api/mentor";
import {
  Alert,
  AuthShell,
  Box,
  Button,
  Field,
  Link as MuiLink,
  Stack,
  TextField,
  Typography,
} from "@bridgelyn/maya-kit";
import { LinkedInButton } from "@bridgelyn/auth";
import { OAuthDivider } from "@bridgelyn/auth";

const DOMAINS = [
  ["software_engineering", "Software Engineering"],
  ["data_science", "Data Science"],
  ["ai_ml", "AI & ML"],
  ["cybersecurity", "Cybersecurity"],
  ["product_management", "Product Management"],
  ["ui_ux", "UI / UX"],
  ["business_management", "Business & Management"],
] as const;

const schema = z.object({
  linkedin_url: z.string().url(),
  current_title: z.string().min(2),
  current_company: z.string().min(2),
  years_of_experience: z
    .string()
    .min(1, "Required")
    .refine((v) => Number.isInteger(Number(v)) && Number(v) >= 3, "Need 3+ years"),
  primary_domain: z.string(),
  bio: z.string().max(800).optional(),
  motivation: z.string().max(800).optional(),
});

type MentorInput = z.infer<typeof schema>;

export function MentorApplyPage(): React.ReactNode {
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<MentorInput>({ resolver: zodResolver(schema) });

  // MUI TextField needs RHF's ref on `inputRef` (its root ref is the wrapper),
  // so destructure ref out and forward the rest for select/textarea fields.
  const { ref: domainRef, ...domainField } = register("primary_domain");
  const { ref: bioRef, ...bioField } = register("bio");
  const { ref: motivationRef, ...motivationField } = register("motivation");

  const onSubmit = handleSubmit(async (values) => {
    setSubmitting(true);
    setError(null);
    try {
      await mentorApi.apply({
        ...values,
        years_of_experience: Number(values.years_of_experience),
      });
      navigate("/mentor/pending", { replace: true });
    } catch (err) {
      const message =
        err && typeof err === "object" && "response" in err
          ? JSON.stringify((err as { response?: { data?: unknown } }).response?.data ?? err)
          : "Application failed";
      setError(message);
    } finally {
      setSubmitting(false);
    }
  });

  return (
    <AuthShell
      title="Apply to mentor"
      subtitle="Share your story. We verify every mentor before activation (2–5 days)."
      footer={
        <Typography variant="body2" color="text.secondary" sx={{ textAlign: "center" }}>
          <MuiLink component={Link} to="/login/mentor" color="primary" underline="hover">
            Back to sign in
          </MuiLink>
        </Typography>
      }
    >
      <Stack spacing={1.5}>
        <LinkedInButton role="mentor" label="Continue with LinkedIn" onError={setError} />
        <Typography variant="caption" color="text.secondary" sx={{ textAlign: "center" }}>
          Fastest way to apply — we pull your role + company straight from LinkedIn.
        </Typography>
      </Stack>
      <OAuthDivider label="or fill the form" />
      <Box component="form" onSubmit={onSubmit}>
        <Stack spacing={2}>
          <Field
            label="LinkedIn URL"
            type="url"
            placeholder="https://linkedin.com/in/you"
            {...register("linkedin_url")}
            error={errors.linkedin_url?.message}
          />
          <Field
            label="Current title"
            {...register("current_title")}
            error={errors.current_title?.message}
          />
          <Field
            label="Current company"
            {...register("current_company")}
            error={errors.current_company?.message}
          />
          <Field
            label="Years of experience"
            type="number"
            min={3}
            {...register("years_of_experience")}
            error={errors.years_of_experience?.message}
          />
          <TextField
            select
            label="Primary domain"
            defaultValue={DOMAINS[0][0]}
            inputRef={domainRef}
            {...domainField}
            error={Boolean(errors.primary_domain)}
            helperText={errors.primary_domain?.message}
            slotProps={{ select: { native: true } }}
          >
            {DOMAINS.map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </TextField>
          <TextField
            label="Short bio (optional)"
            multiline
            rows={3}
            inputRef={bioRef}
            {...bioField}
            error={Boolean(errors.bio)}
            helperText={errors.bio?.message}
          />
          <TextField
            label="Why mentor? (optional)"
            multiline
            rows={3}
            inputRef={motivationRef}
            {...motivationField}
            error={Boolean(errors.motivation)}
            helperText={errors.motivation?.message}
          />
          {error ? <Alert severity="error">{error}</Alert> : null}
          <Button type="submit" loading={submitting}>
            Submit application
          </Button>
        </Stack>
      </Box>
    </AuthShell>
  );
}
