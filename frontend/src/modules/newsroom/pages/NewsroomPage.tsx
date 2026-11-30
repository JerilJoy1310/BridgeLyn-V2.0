import { useEffect, useState } from "react";

import { DashboardShell } from "@bridgelyn/auth";
import {
  Box,
  Card,
  CardContent,
  Chip,
  Stack,
  Typography,
} from "@bridgelyn/maya-kit";

import { NEWS_CATEGORY_LABELS, newsroomApi, type NewsStory } from "../api/newsroom";

export function NewsroomPage() {
  const [stories, setStories] = useState<NewsStory[]>([]);
  const [open, setOpen] = useState<string | null>(null);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    void newsroomApi
      .list()
      .then(setStories)
      .catch(() => setStories([]))
      .finally(() => setLoaded(true));
  }, []);

  return (
    <DashboardShell
      title="Newsroom"
      description="AI-curated career and industry briefs — practical takeaways for your job hunt."
    >
      {loaded && stories.length === 0 ? (
        <Card sx={{ borderStyle: "dashed" }}>
          <CardContent>
            <Typography color="text.secondary" align="center" sx={{ py: 4 }}>
              No stories yet — check back soon.
            </Typography>
          </CardContent>
        </Card>
      ) : null}

      <Stack spacing={1.5}>
        {stories.map((s) => {
          const expanded = open === s.id;
          return (
            <Card key={s.id} onClick={() => setOpen(expanded ? null : s.id)} sx={{ cursor: "pointer" }}>
              <CardContent>
                <Box sx={{ display: "flex", justifyContent: "space-between", gap: 1, flexWrap: "wrap" }}>
                  <Chip size="small" color="primary" variant="outlined" label={NEWS_CATEGORY_LABELS[s.category]} />
                  <Typography variant="caption" color="text.disabled">
                    {new Date(s.created_at).toLocaleDateString()}
                    {s.mocked ? " · sample" : ""}
                  </Typography>
                </Box>
                <Typography variant="h6" sx={{ mt: 1, fontWeight: 700 }}>
                  {s.title}
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                  {s.summary}
                </Typography>

                {expanded ? (
                  <Box sx={{ mt: 1.5 }}>
                    {s.body.split("\n\n").map((para, i) => (
                      <Typography key={i} variant="body2" sx={{ mb: 1 }}>
                        {para}
                      </Typography>
                    ))}
                    {s.key_takeaways.length > 0 ? (
                      <Box sx={{ mt: 1 }}>
                        <Typography variant="overline" color="text.secondary">
                          Key takeaways
                        </Typography>
                        <Box component="ul" sx={{ mt: 0.5, pl: 2.5, m: 0 }}>
                          {s.key_takeaways.map((t) => (
                            <Typography key={t} component="li" variant="body2" color="text.secondary">
                              {t}
                            </Typography>
                          ))}
                        </Box>
                      </Box>
                    ) : null}
                  </Box>
                ) : (
                  <Typography variant="caption" color="primary" sx={{ mt: 1, display: "block" }}>
                    Read more →
                  </Typography>
                )}
              </CardContent>
            </Card>
          );
        })}
      </Stack>
    </DashboardShell>
  );
}
