import { useEffect, useState } from "react";
import { Code2, ExternalLink, Trash2 } from "lucide-react";

import { DashboardShell } from "@bridgelyn/auth";
import {
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  Grid,
  IconButton,
  Link,
  Stack,
  TextField,
  Typography,
} from "@bridgelyn/maya-kit";

import { showcaseApi, type ShowcaseProject } from "../api/showcase";

export function ShowcasePage() {
  const [projects, setProjects] = useState<ShowcaseProject[]>([]);
  const [form, setForm] = useState({ title: "", description: "", url: "", repo_url: "", tags: "" });
  const [busy, setBusy] = useState(false);

  const refresh = () => showcaseApi.myProjects().then(setProjects).catch(() => setProjects([]));

  useEffect(() => {
    void refresh();
  }, []);

  const submit = async () => {
    if (!form.title.trim()) return;
    setBusy(true);
    try {
      await showcaseApi.create({
        title: form.title.trim(),
        description: form.description.trim(),
        url: form.url.trim(),
        repo_url: form.repo_url.trim(),
        tags: form.tags
          .split(",")
          .map((t) => t.trim())
          .filter(Boolean),
      });
      setForm({ title: "", description: "", url: "", repo_url: "", tags: "" });
      await refresh();
    } finally {
      setBusy(false);
    }
  };

  const remove = async (id: string) => {
    await showcaseApi.remove(id);
    await refresh();
  };

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm((f) => ({ ...f, [k]: e.target.value }));

  return (
    <DashboardShell
      title="My showcase"
      description="Publish the projects you're proud of. Recruiters and mentors can see your published work."
    >
      <Grid container spacing={3}>
        <Grid size={{ xs: 12, lg: 4 }}>
          <Card sx={{ position: { lg: "sticky" }, top: { lg: 88 } }}>
            <CardContent>
              <Stack spacing={2}>
                <TextField label="Project title" value={form.title} onChange={set("title")} />
                <TextField
                  label="Description"
                  value={form.description}
                  onChange={set("description")}
                  multiline
                  rows={3}
                />
                <TextField label="Live URL" value={form.url} onChange={set("url")} />
                <TextField label="Repo URL" value={form.repo_url} onChange={set("repo_url")} />
                <TextField
                  label="Tags (comma-separated)"
                  value={form.tags}
                  onChange={set("tags")}
                />
                <Button loading={busy} onClick={() => void submit()}>
                  Add project
                </Button>
              </Stack>
            </CardContent>
          </Card>
        </Grid>

        <Grid size={{ xs: 12, lg: 8 }}>
          {projects.length === 0 ? (
            <Card sx={{ borderStyle: "dashed" }}>
              <CardContent>
                <Typography color="text.secondary" align="center" sx={{ py: 4 }}>
                  No projects yet — add your first on the left.
                </Typography>
              </CardContent>
            </Card>
          ) : (
            <Stack spacing={1.5}>
              {projects.map((p) => (
                <Card key={p.id}>
                  <CardContent>
                    <Box sx={{ display: "flex", justifyContent: "space-between", gap: 1 }}>
                      <Typography variant="h6" sx={{ fontWeight: 700 }}>
                        {p.title}
                      </Typography>
                      <IconButton size="small" onClick={() => void remove(p.id)} aria-label="Delete">
                        <Trash2 size={18} />
                      </IconButton>
                    </Box>
                    {p.description ? (
                      <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                        {p.description}
                      </Typography>
                    ) : null}
                    {p.tags.length > 0 ? (
                      <Box sx={{ mt: 1, display: "flex", flexWrap: "wrap", gap: 0.75 }}>
                        {p.tags.map((t) => (
                          <Chip key={t} size="small" variant="outlined" label={t} />
                        ))}
                      </Box>
                    ) : null}
                    <Box sx={{ mt: 1.5, display: "flex", gap: 2 }}>
                      {p.url ? (
                        <Link href={p.url} target="_blank" rel="noreferrer" sx={{ display: "inline-flex", alignItems: "center", gap: 0.5, fontSize: 14 }}>
                          <ExternalLink size={15} /> Live
                        </Link>
                      ) : null}
                      {p.repo_url ? (
                        <Link href={p.repo_url} target="_blank" rel="noreferrer" sx={{ display: "inline-flex", alignItems: "center", gap: 0.5, fontSize: 14 }}>
                          <Code2 size={15} /> Code
                        </Link>
                      ) : null}
                    </Box>
                  </CardContent>
                </Card>
              ))}
            </Stack>
          )}
        </Grid>
      </Grid>
    </DashboardShell>
  );
}
