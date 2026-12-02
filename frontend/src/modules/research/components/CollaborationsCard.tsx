import { useEffect, useState } from "react";
import { FlaskConical, Plus } from "lucide-react";

import { useAppSelector } from "@bridgelyn/auth";
import {
  Alert,
  Box,
  Chip,
  MuiButton,
  PersonAvatar,
  SectionCard,
  Stack,
  Stamp,
  TextField,
  Typography,
  useTranslation,
} from "@bridgelyn/maya-kit";

import { researchApi, type Collaboration } from "../api/research";

/** Research collaborations: projects looking for co-authors, and a way to start one. */
export function CollaborationsCard() {
  const { t } = useTranslation("research");
  const me = useAppSelector((state) => state.auth.user?.id);
  const [items, setItems] = useState<Collaboration[] | null>(null);
  const [joined, setJoined] = useState<Record<string, boolean>>({});
  const [composing, setComposing] = useState(false);
  const [form, setForm] = useState({ title: "", description: "", looking_for: "" });
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const load = () =>
    researchApi
      .collaborations()
      .then(setItems)
      .catch(() => setItems([]));

  useEffect(() => {
    void load();
  }, []);

  const start = async () => {
    if (form.title.trim().length < 4) {
      setError(t("Give it a title of at least four letters."));
      return;
    }
    setBusy(true);
    setError(null);
    try {
      await researchApi.startCollaboration({
        title: form.title.trim(),
        description: form.description.trim(),
        looking_for: form.looking_for
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean),
      });
      setForm({ title: "", description: "", looking_for: "" });
      setComposing(false);
      await load();
    } catch {
      setError(t("That didn't save. Try again."));
    } finally {
      setBusy(false);
    }
  };

  const join = async (id: string) => {
    try {
      await researchApi.joinCollaboration(id);
      setJoined((prev) => ({ ...prev, [id]: true }));
    } catch {
      setError(t("That didn't save. Try again."));
    }
  };

  return (
    <SectionCard
      title={t("Research collaborations")}
      subtitle={t("Find co-authors, or start a study and say who you need.")}
      icon={FlaskConical}
      action={
        composing ? undefined : (
          <MuiButton size="small" onClick={() => setComposing(true)} startIcon={<Plus size={16} />} sx={{ minHeight: 44 }}>
            {t("Start one")}
          </MuiButton>
        )
      }
    >
      <Stack spacing={1.5}>
        {composing ? (
          <Stack spacing={1.25} sx={{ p: 1.5, borderRadius: "12px", bgcolor: "action.hover" }}>
            <TextField
              label={t("Research question or title")}
              value={form.title}
              onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
              slotProps={{ htmlInput: { sx: { fontSize: { xs: 16, sm: 14 } } } }}
            />
            <TextField
              label={t("What you'll study, and how")}
              value={form.description}
              onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
              multiline
              minRows={2}
              slotProps={{ htmlInput: { sx: { fontSize: { xs: 16, sm: 14 } } } }}
            />
            <TextField
              label={t("Looking for (comma-separated skills)")}
              value={form.looking_for}
              onChange={(e) => setForm((f) => ({ ...f, looking_for: e.target.value }))}
              slotProps={{ htmlInput: { sx: { fontSize: { xs: 16, sm: 14 } } } }}
            />
            {error ? <Alert severity="error">{error}</Alert> : null}
            <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap" }}>
              <MuiButton variant="contained" disabled={busy} onClick={() => void start()} sx={{ minHeight: 44 }}>
                {t("Post it")}
              </MuiButton>
              <MuiButton color="inherit" onClick={() => setComposing(false)} sx={{ minHeight: 44 }}>
                {t("Cancel")}
              </MuiButton>
            </Box>
          </Stack>
        ) : null}
        {!composing && error ? <Alert severity="error">{error}</Alert> : null}

        {items === null ? null : items.length === 0 ? (
          <Typography variant="body2" color="text.secondary">
            {t("No open collaborations yet. Start the first one.")}
          </Typography>
        ) : (
          <Stack component="ul" spacing={1.5} sx={{ m: 0, p: 0, listStyle: "none" }}>
            {items.map((item) => (
              <Box component="li" key={item.id} sx={{ borderTop: "1px solid", borderColor: "divider", pt: 1.5 }}>
                <Typography sx={{ fontWeight: 700, fontSize: 15 }}>{item.title}</Typography>
                <Typography variant="caption" color="text.secondary" sx={{ display: "inline-flex", alignItems: "center", gap: 0.75, mt: 0.25 }}>
                  <PersonAvatar seed={item.owner_name || item.id} size={20} />
                  {item.owner_name || t("A member")} · {t("{{n}} interested", { n: item.interest_count })}
                </Typography>
                {item.description ? (
                  <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                    {item.description}
                  </Typography>
                ) : null}
                {item.looking_for.length ? (
                  <Box sx={{ display: "flex", gap: 0.5, flexWrap: "wrap", mt: 0.75 }}>
                    {item.looking_for.map((skill) => (
                      <Chip key={skill} size="small" variant="outlined" label={skill} />
                    ))}
                  </Box>
                ) : null}
                <Box sx={{ mt: 1 }}>
                  {item.owner === me ? (
                    <Stamp tone="outline">{t("Yours")}</Stamp>
                  ) : joined[item.id] ? (
                    <Stamp tone="proof">{t("You're in")}</Stamp>
                  ) : (
                    <MuiButton variant="outlined" color="inherit" size="small" onClick={() => void join(item.id)} sx={{ minHeight: 44 }}>
                      {t("I'm interested")}
                    </MuiButton>
                  )}
                </Box>
              </Box>
            ))}
          </Stack>
        )}
      </Stack>
    </SectionCard>
  );
}
