import { useEffect, useState } from "react";
import { ExternalLink } from "lucide-react";

import { DashboardShell } from "@bridgelyn/auth";
import { Box, Card, CardContent, Chip, Grid, Link, Typography } from "@bridgelyn/maya-kit";

import { LINK_CATEGORY_LABELS, communityApi, type CommunityLink } from "../api/community";

export function CommunityLinksPage() {
  const [links, setLinks] = useState<CommunityLink[]>([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    void communityApi
      .links()
      .then(setLinks)
      .catch(() => setLinks([]))
      .finally(() => setLoaded(true));
  }, []);

  return (
    <DashboardShell
      title="Community links"
      description="A curated directory of learning resources, tools, and communities."
    >
      {loaded && links.length === 0 ? (
        <Card sx={{ borderStyle: "dashed" }}>
          <CardContent>
            <Typography color="text.secondary" align="center" sx={{ py: 4 }}>
              No links yet — check back soon.
            </Typography>
          </CardContent>
        </Card>
      ) : null}
      <Grid container spacing={2}>
        {links.map((l) => (
          <Grid key={l.id} size={{ xs: 12, md: 6 }}>
            <Card sx={{ height: "100%" }}>
              <CardContent>
                <Box sx={{ display: "flex", justifyContent: "space-between", gap: 1 }}>
                  <Link
                    href={l.url}
                    target="_blank"
                    rel="noreferrer"
                    sx={{ fontWeight: 600, display: "inline-flex", alignItems: "center", gap: 0.5 }}
                  >
                    {l.title} <ExternalLink size={14} />
                  </Link>
                  <Chip size="small" variant="outlined" label={LINK_CATEGORY_LABELS[l.category]} />
                </Box>
                {l.description ? (
                  <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                    {l.description}
                  </Typography>
                ) : null}
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>
    </DashboardShell>
  );
}
