import { useEffect, useState } from "react";
import { Code2, ExternalLink, FolderPlus, Layers, Trash2 } from "lucide-react";

import { DashboardShell } from "@bridgelyn/auth";
import {
  Box,
  BridgeArcs,
  Button,
  Card,
  CardContent,
  Chip,
  EmptyState,
  Grid,
  HeroMark,
  HeroPanel,
  PeopleScene,
  IconButton,
  InitialTile,
  Link,
  SectionCard,
  Stack,
  Stamp,
  TextField,
  Typography,
  brand,
} from "@bridgelyn/maya-kit";

import { showcaseApi, type ShowcaseProject } from "../api/showcase";

export function ShowcasePage() {
  const [projects, setProjects] = useState<ShowcaseProject[] | null>(null);
  const [form, setForm] = useState({
    title: "",
    description: "",
    url: "",
    repo_url: "",
    tags: "",
  });
  const [busy, setBusy] = useState(false);

  const refresh = () =>
    showcaseApi
      .myProjects()
      .then(setProjects)
      .catch(() => setProjects([]));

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

  const set =
    (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) =>
      setForm((f) => ({ ...f, [k]: e.target.value }));

  const list = projects ?? [];
  const tags = new Set(list.flatMap((p) => p.tags));

  return (
    <DashboardShell
      title="My showcase"
      description="Publish the projects you're proud of. Recruiters and mentors can see your published work."
    >
      <Stack spacing={2.5}>
        <HeroPanel
          eyebrow="Proof of work"
          title={
            <>
              Show the work. <HeroMark>Let it speak.</HeroMark>
            </>
          }
          description="Projects here sit on your Talent Passport, so recruiters and mentors see what you've built, not just where you studied."
          stats={[
            { label: "Projects", value: projects ? list.length : null },
            {
              label: "Live demos",
              value: projects ? list.filter((p) => p.url).length : null,
            },
            { label: "Skills tagged", value: projects ? tags.size : null },
          ]}
          loading={projects === null}
          aside={
            <PeopleScene
              seeds={["aditi", "kabir", "zoya", "dev"]}
              badge={
                <Stamp tone="proof" onDark tilt={-3}>
                  Project shipped
                </Stamp>
              }
            />
          }
        />

        <Grid container spacing={2.5}>
          <Grid size={{ xs: 12, lg: 4 }}>
            <SectionCard
              title="Add a project"
              icon={FolderPlus}
              sx={{ position: { lg: "sticky" }, top: { lg: 88 } }}
            >
              <Stack spacing={2}>
                <TextField
                  label="Project title"
                  value={form.title}
                  onChange={set("title")}
                />
                <TextField
                  label="Description"
                  value={form.description}
                  onChange={set("description")}
                  multiline
                  rows={3}
                />
                <TextField
                  label="Live URL"
                  value={form.url}
                  onChange={set("url")}
                />
                <TextField
                  label="Repo URL"
                  value={form.repo_url}
                  onChange={set("repo_url")}
                />
                <TextField
                  label="Tags (comma-separated)"
                  value={form.tags}
                  onChange={set("tags")}
                />
                <Button loading={busy} onClick={() => void submit()}>
                  Add project
                </Button>
              </Stack>
            </SectionCard>
          </Grid>

          <Grid size={{ xs: 12, lg: 8 }}>
            {projects !== null && list.length === 0 ? (
              <Card>
                <EmptyState
                  icon={Layers}
                  title="No projects yet"
                  description="Add your first project on the left: a title, a line on what it does, and a link to the code or the live demo."
                />
              </Card>
            ) : (
              <Grid container spacing={2}>
                {list.map((p) => (
                  <Grid key={p.id} size={{ xs: 12, md: 6 }}>
                    <Card
                      sx={{
                        height: "100%",
                        display: "flex",
                        flexDirection: "column",
                      }}
                    >
                      <Box
                        sx={{
                          position: "relative",
                          overflow: "hidden",
                          bgcolor: brand.deep,
                          px: 2.5,
                          py: 2,
                          display: "flex",
                          alignItems: "center",
                          gap: 1.5,
                        }}
                      >
                        <BridgeArcs
                          size={200}
                          color={brand.actionOnDark}
                          opacity={0.2}
                          sx={{ right: -40, top: -14 }}
                        />
                        <InitialTile name={p.title} size={40} tone="deep" />
                        <Typography
                          component="h2"
                          sx={{
                            position: "relative",
                            color: brand.white,
                            fontSize: 17,
                            fontWeight: 700,
                            minWidth: 0,
                            flex: 1,
                          }}
                          noWrap
                        >
                          {p.title}
                        </Typography>
                        <IconButton
                          size="small"
                          onClick={() => void remove(p.id)}
                          aria-label={`Delete ${p.title}`}
                          sx={{
                            position: "relative",
                            color: brand.mutedOnDark,
                            "&:hover": { color: brand.white },
                          }}
                        >
                          <Trash2 size={18} />
                        </IconButton>
                      </Box>
                      <CardContent
                        sx={{
                          flex: 1,
                          display: "flex",
                          flexDirection: "column",
                        }}
                      >
                        {p.description ? (
                          <Typography variant="body2" color="text.secondary">
                            {p.description}
                          </Typography>
                        ) : null}
                        {p.tags.length > 0 ? (
                          <Box
                            sx={{
                              mt: 1.25,
                              display: "flex",
                              flexWrap: "wrap",
                              gap: 0.75,
                            }}
                          >
                            {p.tags.map((t) => (
                              <Chip
                                key={t}
                                size="small"
                                variant="outlined"
                                label={t}
                              />
                            ))}
                          </Box>
                        ) : null}
                        <Box
                          sx={{
                            mt: "auto",
                            pt: 1.75,
                            display: "flex",
                            gap: 2.5,
                          }}
                        >
                          {p.url ? (
                            <Link
                              href={p.url}
                              target="_blank"
                              rel="noreferrer"
                              sx={{
                                display: "inline-flex",
                                alignItems: "center",
                                gap: 0.5,
                                fontSize: 14,
                                fontWeight: 600,
                              }}
                            >
                              <ExternalLink size={15} aria-hidden /> Live demo
                            </Link>
                          ) : null}
                          {p.repo_url ? (
                            <Link
                              href={p.repo_url}
                              target="_blank"
                              rel="noreferrer"
                              sx={{
                                display: "inline-flex",
                                alignItems: "center",
                                gap: 0.5,
                                fontSize: 14,
                                fontWeight: 600,
                              }}
                            >
                              <Code2 size={15} aria-hidden /> Code
                            </Link>
                          ) : null}
                        </Box>
                      </CardContent>
                    </Card>
                  </Grid>
                ))}
              </Grid>
            )}
          </Grid>
        </Grid>
      </Stack>
    </DashboardShell>
  );
}
