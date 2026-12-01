import { useEffect, useState } from "react";
import { ChevronDown, Newspaper } from "lucide-react";

import { DashboardShell } from "@bridgelyn/auth";
import {
  Box,
  Card,
  CardContent,
  Chip,
  EmptyState,
  HeroMark,
  HeroPanel,
  PeopleScene,
  MuiButton,
  Stack,
  Typography,
} from "@bridgelyn/maya-kit";

import {
  NEWS_CATEGORY_LABELS,
  newsroomApi,
  type NewsStory,
} from "../api/newsroom";

export function NewsroomPage() {
  const [stories, setStories] = useState<NewsStory[] | null>(null);
  const [open, setOpen] = useState<string | null>(null);

  useEffect(() => {
    void newsroomApi
      .list()
      .then(setStories)
      .catch(() => setStories([]));
  }, []);

  return (
    <DashboardShell
      title="Newsroom"
      description="AI-curated career and industry briefs — practical takeaways for your job hunt."
    >
      <Stack spacing={2.5}>
        <HeroPanel
          accent="jo"
          eyebrow="Briefs"
          title={
            <>
              What's moving in <HeroMark>hiring</HeroMark>, in two minutes
            </>
          }
          description="Short briefs on careers and industry, each with what it means for your job hunt."
          stats={[{ label: "Briefs", value: stories ? stories.length : null }]}
          loading={stories === null}
          aside={<PeopleScene seeds={["neha", "vikram-recruiter", "ananya"]} />}
        />

        {stories !== null && stories.length === 0 ? (
          <Card>
            <EmptyState
              icon={Newspaper}
              title="No briefs yet"
              description="New briefs on hiring, skills and industries land here every week."
            />
          </Card>
        ) : null}

        <Stack spacing={1.5}>
          {(stories ?? []).map((s) => {
            const expanded = open === s.id;
            const bodyId = `story-${s.id}`;
            return (
              <Card key={s.id}>
                <CardContent sx={{ p: { xs: 2.5, sm: 3 } }}>
                  <Box
                    sx={{
                      display: "flex",
                      justifyContent: "space-between",
                      gap: 1,
                      flexWrap: "wrap",
                      alignItems: "center",
                    }}
                  >
                    <Chip
                      size="small"
                      color="primary"
                      variant="outlined"
                      label={NEWS_CATEGORY_LABELS[s.category]}
                    />
                    <Typography variant="caption" color="text.secondary">
                      {new Date(s.created_at).toLocaleDateString(undefined, {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                      })}
                      {s.mocked ? " · sample" : ""}
                    </Typography>
                  </Box>
                  <Typography
                    component="h2"
                    sx={{
                      mt: 1.25,
                      fontSize: 19,
                      fontWeight: 700,
                      letterSpacing: "-0.01em",
                    }}
                  >
                    {s.title}
                  </Typography>
                  <Typography
                    variant="body2"
                    color="text.secondary"
                    sx={{ mt: 0.75 }}
                  >
                    {s.summary}
                  </Typography>

                  {expanded ? (
                    <Box id={bodyId} sx={{ mt: 2 }}>
                      {s.body.split("\n\n").map((para, i) => (
                        <Typography key={i} variant="body2" sx={{ mb: 1.25 }}>
                          {para}
                        </Typography>
                      ))}
                      {s.key_takeaways.length > 0 ? (
                        <Box
                          sx={{
                            mt: 1.5,
                            p: 2,
                            borderRadius: "12px",
                            bgcolor: "action.hover",
                          }}
                        >
                          <Typography
                            variant="overline"
                            color="text.secondary"
                            component="h3"
                          >
                            What it means for you
                          </Typography>
                          <Box component="ul" sx={{ mt: 0.5, mb: 0, pl: 2.5 }}>
                            {s.key_takeaways.map((t) => (
                              <Typography
                                key={t}
                                component="li"
                                variant="body2"
                                sx={{ mb: 0.5 }}
                              >
                                {t}
                              </Typography>
                            ))}
                          </Box>
                        </Box>
                      ) : null}
                    </Box>
                  ) : null}

                  <MuiButton
                    variant="text"
                    onClick={() => setOpen(expanded ? null : s.id)}
                    aria-expanded={expanded}
                    aria-controls={expanded ? bodyId : undefined}
                    endIcon={
                      <Box
                        component="span"
                        sx={{
                          display: "flex",
                          transform: expanded ? "rotate(180deg)" : "none",
                          transition: "transform 150ms",
                        }}
                      >
                        <ChevronDown size={16} aria-hidden />
                      </Box>
                    }
                    sx={{ mt: 1, ml: -1.5, px: 1.5 }}
                  >
                    {expanded ? "Show less" : "Read the brief"}
                  </MuiButton>
                </CardContent>
              </Card>
            );
          })}
        </Stack>
      </Stack>
    </DashboardShell>
  );
}
