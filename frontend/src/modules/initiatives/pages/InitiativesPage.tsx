import { useEffect, useState } from "react";

import { DashboardShell } from "@bridgelyn/auth";
import {
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  MenuItem,
  Stack,
  TextField,
  Typography,
} from "@bridgelyn/maya-kit";

import { initiativesApi, type Initiative, type InitiativeKind } from "../api/initiatives";

export function InitiativesPage() {
  const [items, setItems] = useState<Initiative[]>([]);
  const [interested, setInterested] = useState<Record<string, boolean>>({});
  const [form, setForm] = useState({
    kind: "project" as InitiativeKind,
    title: "",
    description: "",
    category: "",
    looking_for: "",
  });
  const [busy, setBusy] = useState(false);

  const refresh = () => initiativesApi.browse().then(setItems).catch(() => setItems([]));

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
        looking_for: form.looking_for.split(",").map((s) => s.trim()).filter(Boolean),
      });
      setForm({ kind: "project", title: "", description: "", category: "", looking_for: "" });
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

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm((f) => ({ ...f, [k]: e.target.value }));

  return (
    <DashboardShell
      title="Projects & initiatives"
      description="Discover student-led projects and initiatives — or start your own and find collaborators."
    >
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Stack spacing={2}>
            <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap" }}>
              <TextField
                select
                label="Kind"
                value={form.kind}
                onChange={(e) => setForm((f) => ({ ...f, kind: e.target.value as InitiativeKind }))}
                sx={{ minWidth: 140 }}
              >
                <MenuItem value="project">Project</MenuItem>
                <MenuItem value="initiative">Initiative</MenuItem>
              </TextField>
              <TextField label="Title" value={form.title} onChange={set("title")} sx={{ flex: 1, minWidth: 200 }} />
            </Box>
            <TextField
              label="Description"
              value={form.description}
              onChange={set("description")}
              multiline
              rows={2}
            />
            <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap" }}>
              <TextField label="Category" value={form.category} onChange={set("category")} sx={{ flex: 1, minWidth: 160 }} />
              <TextField
                label="Looking for (comma-separated)"
                value={form.looking_for}
                onChange={set("looking_for")}
                sx={{ flex: 1, minWidth: 200 }}
              />
            </Box>
            <Box sx={{ display: "flex", justifyContent: "flex-end" }}>
              <Button fullWidth={false} loading={busy} onClick={() => void create()}>
                Start it
              </Button>
            </Box>
          </Stack>
        </CardContent>
      </Card>

      <Stack spacing={1.5}>
        {items.map((it) => (
          <Card key={it.id}>
            <CardContent>
              <Box sx={{ display: "flex", justifyContent: "space-between", gap: 2, flexWrap: "wrap" }}>
                <Box sx={{ minWidth: 0 }}>
                  <Typography variant="h6" sx={{ fontWeight: 700 }}>
                    {it.title}{" "}
                    <Chip size="small" variant="outlined" label={it.kind} sx={{ ml: 0.5 }} />
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    by {it.owner_name || "member"} · {it.interest_count} interested
                  </Typography>
                </Box>
                {interested[it.id] ? (
                  <Chip size="small" color="success" label="Interested" />
                ) : (
                  <Button variant="secondary" fullWidth={false} onClick={() => void express(it.id)}>
                    I'm interested
                  </Button>
                )}
              </Box>
              {it.description ? (
                <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                  {it.description}
                </Typography>
              ) : null}
              {it.looking_for.length > 0 ? (
                <Box sx={{ mt: 1, display: "flex", flexWrap: "wrap", gap: 0.75 }}>
                  {it.looking_for.map((s) => (
                    <Chip key={s} size="small" variant="outlined" label={s} />
                  ))}
                </Box>
              ) : null}
            </CardContent>
          </Card>
        ))}
        {items.length === 0 ? (
          <Card sx={{ borderStyle: "dashed" }}>
            <CardContent>
              <Typography color="text.secondary" align="center" sx={{ py: 4 }}>
                No open initiatives yet — start the first one above.
              </Typography>
            </CardContent>
          </Card>
        ) : null}
      </Stack>
    </DashboardShell>
  );
}
