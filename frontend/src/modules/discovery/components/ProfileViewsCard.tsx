import { useEffect, useState } from "react";
import { Eye } from "lucide-react";

import { Box, Card, CardContent, Chip, Stack, Typography } from "@bridgelyn/maya-kit";

import { discoveryApi, type WhoViewedMe } from "../api/discovery";

/**
 * "Who viewed your profile" summary for a dashboard tile. Self-fetches; renders
 * nothing until loaded.
 */
export function ProfileViewsCard() {
  const [data, setData] = useState<WhoViewedMe | null>(null);

  useEffect(() => {
    void discoveryApi
      .whoViewedMe()
      .then(setData)
      .catch(() => setData(null));
  }, []);

  if (!data) return null;

  return (
    <Card>
      <CardContent>
        <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
          <Eye size={18} />
          <Typography variant="overline" color="text.secondary">
            Who viewed your profile
          </Typography>
        </Box>
        <Typography variant="h4" sx={{ mt: 0.5, fontWeight: 700 }}>
          {data.total}
        </Typography>
        {data.viewers.length > 0 ? (
          <Stack spacing={0.5} sx={{ mt: 1 }}>
            {data.viewers.slice(0, 3).map((v, i) => (
              <Box key={i} sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                <Typography variant="body2">{v.viewer_name || "Someone"}</Typography>
                <Chip size="small" variant="outlined" label={v.viewer_role.replace("_", " ")} />
              </Box>
            ))}
          </Stack>
        ) : (
          <Typography variant="caption" color="text.secondary">
            No views yet — complete your profile to get discovered.
          </Typography>
        )}
      </CardContent>
    </Card>
  );
}
