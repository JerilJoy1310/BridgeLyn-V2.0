import { useEffect, useState } from "react";
import { Rocket, Sprout } from "lucide-react";

import { DashboardShell } from "@bridgelyn/auth";
import {
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  EmptyState,
  Grid,
  HeroMark,
  HeroPanel,
  PeopleScene,
  InitialTile,
  MenuItem,
  PersonAvatar,
  SectionCard,
  Stack,
  Stamp,
  TextField,
  Typography,
} from "@bridgelyn/maya-kit";

import {
  initiativesApi,
  type Initiative,
  type InitiativeKind,
} from "../api/initiatives";

export function InitiativesPage() {
  const [items, setItems] = useState<Initiative[] | null>(null);
  const [interested, setInterested] = useState<Record<string, boolean>>({});
  const [form, setForm] = useState({
    kind: "project" as InitiativeKind,
    title: "",
    description: "",
    category: "",
    looking_for: "",
  });
  const [busy, setBusy] = useState(false);

  const refresh = () =>
    initiativesApi
      .browse()
      .then(setItems)
      .catch(() => setItems([]));

  useEffect(() => {
    void refresh();
  }, []);

  const create = async () => {
    if (!form.title.trim()) return;
    setBusy(true);
    try {
      await initiativesApi.create({
        kind: form.kind,
        title: form.title.trim(),
        description: form.description.trim(),
        category: form.category.trim(),
        looking_for: form.looking_for
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean),
      });
      setForm({
        kind: "project",
        title: "",
        description: "",
        category: "",
        looking_for: "",
      });
      await refresh();
    } finally {
      setBusy(false);
    }
  };

  const express = async (id: string) => {
    await initiativesApi.expressInterest(id);
    setInterested((prev) => ({ ...prev, [id]: true }));
    await refresh();
  };

  const set =
    (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) =>
      setForm((f) => ({ ...f, [k]: e.target.value }));

  return (
    <DashboardShell
      title="Projects & initiatives"
      description="Discover student-led projects and initiatives — or start your own and find collaborators."
    >
      <Stack spacing={2.5}>
        <HeroPanel
          eyebrow="Build together"
          title={
            <>
              Find your <HeroMark>crew</HeroMark>. Ship something real.
            </>
          }
          description="Student-led projects and initiatives looking for people. Join one, or start your own and say who you need."
          stats={[
            { label: "Open now", value: items ? items.length : null },
            {
              label: "Projects",
              value: items
                ? items.filter((i) => i.kind === "project").length
                : null,
            },
            {
              label: "Initiatives",
              value: items
                ? items.filter((i) => i.kind === "initiative").length
                : null,
            },
          ]}
          loading={items === null}
          aside={
            <PeopleScene
              seeds={["dev", "aditi", "rahul", "zoya"]}
              badge={
                <Stamp tone="proof" onDark tilt={-3}>
                  Looking for collaborators
                </Stamp>
              }
            />
          }
        />

        <Grid container spacing={2.5}>
          <Grid size={{ xs: 12, lg: 5 }}>
            <SectionCard
              title="Start something"
              icon={Rocket}
              sx={{ position: { lg: "sticky" }, top: { lg: 88 } }}
            >
              <Stack spacing={2}>
                <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap" }}>
                  <TextField
                    select
                    label="Kind"
                    value={form.kind}
                    onChange={(e) =>
                      setForm((f) => ({
                        ...f,
                        kind: e.target.value as InitiativeKind,
                      }))
                    }
                    sx={{ minWidth: 140 }}
                  >
                    <MenuItem value="project">Project</MenuItem>
                    <MenuItem value="initiative">Initiative</MenuItem>
                    <MenuItem value="research">Research collaboration</MenuItem>
                  </TextField>
                  <TextField
                    label="Title"
                    value={form.title}
                    onChange={set("title")}
                    sx={{ flex: 1, minWidth: 200 }}
                  />
                </Box>
                <TextField
                  label="Description"
                  value={form.description}
                  onChange={set("description")}
                  multiline
                  rows={2}
                />
                <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap" }}>
                  <TextField
                    label="Category"
                    value={form.category}
                    onChange={set("category")}
                    sx={{ flex: 1, minWidth: 160 }}
                  />
                  <TextField
                    label="Looking for (comma-separated)"
                    value={form.looking_for}
                    onChange={set("looking_for")}
                    sx={{ flex: 1, minWidth: 200 }}
                  />
                </Box>
                <Button loading={busy} onClick={() => void create()}>
                  Start it
                </Button>
              </Stack>
            </SectionCard>
          </Grid>

          <Grid size={{ xs: 12, lg: 7 }}>
            <Stack spacing={1.5}>
              {(items ?? []).map((it) => (
                <Card key={it.id}>
                  <CardContent sx={{ p: { xs: 2.5, sm: 3 } }}>
                    <Box
                      sx={{
                        display: "flex",
                        gap: 1.75,
                        alignItems: "flex-start",
                        flexWrap: "wrap",
                      }}
                    >
                      <InitialTile name={it.title} size={44} />
                      <Box sx={{ minWidth: 0, flex: "1 1 200px" }}>
                        <Box
                          sx={{
                            display: "flex",
                            gap: 1,
                            alignItems: "center",
                            flexWrap: "wrap",
                          }}
                        >
                          <Typography
                            component="h2"
                            sx={{ fontSize: 17, fontWeight: 700 }}
                          >
                            {it.title}
                          </Typography>
                          <Chip
                            size="small"
                            variant="outlined"
                            color="primary"
                            label={
                              it.kind === "project"
                                ? "Project"
                                : it.kind === "research"
                                  ? "Research"
                                  : "Initiative"
                            }
                          />
                        </Box>
                        <Typography
                          variant="caption"
                          color="text.secondary"
                          sx={{
                            display: "inline-flex",
                            alignItems: "center",
                            gap: 0.75,
                            mt: 0.5,
                          }}
                        >
                          <PersonAvatar
                            seed={it.owner_name || it.id}
                            size={20}
                          />
                          {it.owner_name || "A member"} · {it.interest_count}{" "}
                          interested
                        </Typography>
                      </Box>
                      {interested[it.id] ? (
                        <Stamp tone="proof">You're in</Stamp>
                      ) : (
                        <Button
                          variant="secondary"
                          fullWidth={false}
                          onClick={() => void express(it.id)}
                        >
                          I'm interested
                        </Button>
                      )}
                    </Box>
                    {it.description ? (
                      <Typography
                        variant="body2"
                        color="text.secondary"
                        sx={{ mt: 1 }}
                      >
                        {it.description}
                      </Typography>
                    ) : null}
                    {it.looking_for.length > 0 ? (
                      <Box
                        sx={{
                          mt: 1,
                          display: "flex",
                          flexWrap: "wrap",
                          gap: 0.75,
                        }}
                      >
                        {it.looking_for.map((s) => (
                          <Chip
                            key={s}
                            size="small"
                            variant="outlined"
                            label={s}
                          />
                        ))}
                      </Box>
                    ) : null}
                  </CardContent>
                </Card>
              ))}
              {items !== null && items.length === 0 ? (
                <Card>
                  <EmptyState
                    icon={Sprout}
                    title="Nothing open yet"
                    description="Start the first project or initiative and list the skills you're looking for."
                  />
                </Card>
              ) : null}
            </Stack>
          </Grid>
        </Grid>
      </Stack>
    </DashboardShell>
  );
}
