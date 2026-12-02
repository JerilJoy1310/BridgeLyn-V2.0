import { useEffect, useState } from "react";
import { IdCard } from "lucide-react";

import {
  Alert,
  Box,
  Link,
  MuiButton,
  SectionCard,
  Stack,
  TextField,
  Typography,
  useTranslation,
} from "@bridgelyn/maya-kit";

import { researchApi, type ResearchProfile } from "../api/research";

interface FieldErrors {
  orcid?: string;
  scholar_url?: string;
  detail?: string;
}

function errorsFrom(error: unknown): FieldErrors {
  const data = (error as { response?: { data?: Record<string, unknown> } })?.response?.data;
  if (!data || typeof data !== "object") return { detail: "" };
  const first = (v: unknown) => (Array.isArray(v) ? String(v[0]) : typeof v === "string" ? v : undefined);
  return { orcid: first(data.orcid), scholar_url: first(data.scholar_url), detail: first(data.detail) };
}

/** Researcher identity: ORCID iD, Google Scholar and research interests. */
export function ProfileCard({ onInterests }: { onInterests?: (interests: string[]) => void }) {
  const { t } = useTranslation("research");
  const [profile, setProfile] = useState<ResearchProfile | null>(null);
  const [orcid, setOrcid] = useState("");
  const [scholar, setScholar] = useState("");
  const [interests, setInterests] = useState("");
  const [errors, setErrors] = useState<FieldErrors>({});
  const [saved, setSaved] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    researchApi
      .profile()
      .then((p) => {
        setProfile(p);
        setOrcid(p.orcid);
        setScholar(p.scholar_url);
        setInterests(p.interests.join(", "));
        onInterests?.(p.interests);
      })
      .catch(() => setProfile({ orcid: "", scholar_url: "", interests: [] }));
    // Load once; `onInterests` is a setter from the page.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const save = async () => {
    setBusy(true);
    setErrors({});
    setSaved(false);
    try {
      const list = interests
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean)
        .slice(0, 12);
      const next = await researchApi.updateProfile({ orcid: orcid.trim(), scholar_url: scholar.trim(), interests: list });
      setProfile(next);
      setOrcid(next.orcid);
      setSaved(true);
      onInterests?.(next.interests);
    } catch (error) {
      const found = errorsFrom(error);
      setErrors(found.orcid || found.scholar_url ? found : { detail: t("That didn't save. Try again.") });
    } finally {
      setBusy(false);
    }
  };

  return (
    <SectionCard title={t("Researcher profile")} subtitle={t("Link your iDs so your work can be found and verified.")} icon={IdCard}>
      <Stack spacing={1.5}>
        <TextField
          label={t("ORCID iD")}
          placeholder="0000-0002-1825-0097"
          value={orcid}
          onChange={(e) => setOrcid(e.target.value)}
          error={Boolean(errors.orcid)}
          helperText={errors.orcid ? t("That isn't a valid ORCID iD (0000-0000-0000-0000).") : undefined}
          slotProps={{ htmlInput: { sx: { fontSize: { xs: 16, sm: 14 } } } }}
        />
        <TextField
          label={t("Google Scholar profile link")}
          value={scholar}
          onChange={(e) => setScholar(e.target.value)}
          error={Boolean(errors.scholar_url)}
          helperText={errors.scholar_url ? t("Use your Google Scholar profile link.") : undefined}
          inputMode="url"
          slotProps={{ htmlInput: { sx: { fontSize: { xs: 16, sm: 14 } } } }}
        />
        <TextField
          label={t("Research interests (comma-separated)")}
          value={interests}
          onChange={(e) => setInterests(e.target.value)}
          slotProps={{ htmlInput: { sx: { fontSize: { xs: 16, sm: 14 } } } }}
        />
        {errors.detail ? <Alert severity="error">{errors.detail}</Alert> : null}
        {saved ? <Alert severity="success">{t("Saved.")}</Alert> : null}
        <Box sx={{ display: "flex", gap: 1.5, alignItems: "center", flexWrap: "wrap" }}>
          <MuiButton variant="contained" disabled={busy || !profile} onClick={() => void save()} sx={{ minHeight: 44 }}>
            {t("Save profile")}
          </MuiButton>
          {profile?.orcid ? (
            <Link href={`https://orcid.org/${profile.orcid}`} target="_blank" rel="noopener noreferrer" sx={{ fontWeight: 600 }}>
              {t("View on ORCID")}
            </Link>
          ) : (
            <Typography variant="caption" color="text.secondary">
              {t("No ORCID iD yet? It's free:")}{" "}
              <Link href="https://orcid.org/register" target="_blank" rel="noopener noreferrer">
                orcid.org/register
              </Link>
            </Typography>
          )}
        </Box>
      </Stack>
    </SectionCard>
  );
}
