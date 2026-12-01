import { useEffect, useState } from "react";
import { ExternalLink, Library } from "lucide-react";

import { DashboardShell } from "@bridgelyn/auth";
import {
  Box,
  Card,
  CardContent,
  Chip,
  EmptyState,
  Grid,
  HeroMark,
  HeroPanel,
  PeopleScene,
  InitialTile,
  Link,
  Stack,
  Typography,
} from "@bridgelyn/maya-kit";

import {
  LINK_CATEGORY_LABELS,
  communityApi,
  type CommunityLink,
} from "../api/community";

export function CommunityLinksPage() {
  const [links, setLinks] = useState<CommunityLink[] | null>(null);

  useEffect(() => {
    void communityApi
      .links()
      .then(setLinks)
      .catch(() => setLinks([]));
  }, []);

  const categories = new Set((links ?? []).map((l) => l.category));

  return (
    <DashboardShell
      title="Community links"
      description="A curated directory of learning resources, tools, and communities."
    >
      <Stack spacing={2.5}>
        <HeroPanel
          eyebrow="Directory"
          title={
            <>
              The useful corners of the internet, <HeroMark>sorted</HeroMark>
            </>
          }
          description="Courses, tools and communities that mentors on Bridgelyn actually recommend."
          stats={[
            { label: "Links", value: links ? links.length : null },
            { label: "Categories", value: links ? categories.size : null },
          ]}
          loading={links === null}
          aside={<PeopleScene seeds={["meera", "arjun", "kavya"]} />}
        />

        {links !== null && links.length === 0 ? (
          <Card>
            <EmptyState
              icon={Library}
              title="No links yet"
              description="The directory fills up as mentors and the team add resources. Check back soon."
            />
          </Card>
        ) : null}

        <Grid container spacing={2}>
          {(links ?? []).map((l) => (
            <Grid key={l.id} size={{ xs: 12, md: 6 }}>
              <Card sx={{ height: "100%" }}>
                <CardContent
                  sx={{ display: "flex", gap: 1.75, p: { xs: 2.5, sm: 3 } }}
                >
                  <InitialTile name={l.title} size={44} />
                  <Box sx={{ minWidth: 0, flex: 1 }}>
                    <Box
                      sx={{
                        display: "flex",
                        justifyContent: "space-between",
                        gap: 1,
                        flexWrap: "wrap",
                        alignItems: "flex-start",
                      }}
                    >
                      <Link
                        href={l.url}
                        target="_blank"
                        rel="noreferrer"
                        sx={{
                          fontWeight: 700,
                          fontSize: 16,
                          display: "inline-flex",
                          alignItems: "center",
                          gap: 0.5,
                        }}
                      >
                        {l.title} <ExternalLink size={14} aria-hidden />
                      </Link>
                      <Chip
                        size="small"
                        variant="outlined"
                        label={LINK_CATEGORY_LABELS[l.category]}
                      />
                    </Box>
                    {l.description ? (
                      <Typography
                        variant="body2"
                        color="text.secondary"
                        sx={{ mt: 0.75 }}
                      >
                        {l.description}
                      </Typography>
                    ) : null}
                  </Box>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      </Stack>
    </DashboardShell>
  );
}
