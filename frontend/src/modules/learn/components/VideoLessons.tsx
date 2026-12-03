import { useState } from "react";
import { ExternalLink, Play, PlayCircle, X } from "lucide-react";

import { Box, ButtonBase, Chip, IconButton, MuiButton, SectionCard, Typography, useTranslation } from "@bridgelyn/maya-kit";

import type { VideoLesson } from "../api/learn";

const watchUrl = (id: string) => `https://www.youtube.com/watch?v=${encodeURIComponent(id)}`;
// YouTube's privacy-enhanced player: no cookies until the learner presses play.
const embedUrl = (id: string) =>
  `https://www.youtube-nocookie.com/embed/${encodeURIComponent(id)}?autoplay=1&rel=0&modestbranding=1`;
const thumbUrl = (id: string) => `https://i.ytimg.com/vi/${encodeURIComponent(id)}/mqdefault.jpg`;

/**
 * Free video lessons for a path (ADR-032): lectures from open courses such as
 * freeCodeCamp and Harvard CS50, played in place. Nothing loads from YouTube's
 * player until the learner picks a video.
 */
export function VideoLessons({ videos }: { videos: VideoLesson[] }) {
  const { t } = useTranslation("learn");
  const [playing, setPlaying] = useState<string | null>(null);
  if (!videos.length) return null;

  return (
    <SectionCard
      title={t("Video lessons")}
      subtitle={t("Free lectures from open courses. They play here from YouTube.")}
      icon={PlayCircle}
    >
      <Box component="ul" sx={{ m: 0, p: 0, listStyle: "none", display: "grid", gap: 1.25 }}>
        {videos.map((video) => {
          const active = playing === video.id;
          return (
            <Box component="li" key={video.id}>
              <Box
                sx={{
                  display: "flex",
                  alignItems: "stretch",
                  border: "1px solid",
                  borderColor: active ? "primary.main" : "divider",
                  borderRadius: 2,
                  overflow: "hidden",
                }}
              >
                <ButtonBase
                  onClick={() => setPlaying(active ? null : video.id)}
                  aria-pressed={active}
                  aria-label={t("Play {{title}}", { title: video.title })}
                  sx={{
                    flex: 1,
                    minWidth: 0,
                    minHeight: 44,
                    p: 1.25,
                    gap: 1.25,
                    display: "flex",
                    alignItems: "flex-start",
                    justifyContent: "flex-start",
                    textAlign: "left",
                    "&:hover": { bgcolor: "action.hover" },
                    "&.Mui-focusVisible": { bgcolor: "action.focus" },
                  }}
                >
                  <Box
                    aria-hidden
                    sx={{
                      display: { xs: "grid", sm: "none" },
                      placeItems: "center",
                      flexShrink: 0,
                      width: 36,
                      height: 36,
                      borderRadius: "50%",
                      bgcolor: "primary.main",
                      color: "primary.contrastText",
                    }}
                  >
                    <Play size={16} fill="currentColor" />
                  </Box>
                  <Box
                    sx={{
                      display: { xs: "none", sm: "block" },
                      position: "relative",
                      flexShrink: 0,
                      width: 128,
                      aspectRatio: "16 / 9",
                      borderRadius: 1.5,
                      overflow: "hidden",
                      bgcolor: "action.hover",
                    }}
                  >
                    <Box
                      component="img"
                      src={thumbUrl(video.id)}
                      alt=""
                      loading="lazy"
                      sx={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
                    />
                    <Box aria-hidden sx={{ position: "absolute", inset: 0, display: "grid", placeItems: "center" }}>
                      <Box
                        sx={{
                          width: 32,
                          height: 32,
                          borderRadius: "50%",
                          display: "grid",
                          placeItems: "center",
                          bgcolor: "primary.main",
                          color: "primary.contrastText",
                          boxShadow: 2,
                        }}
                      >
                        <Play size={16} fill="currentColor" />
                      </Box>
                    </Box>
                  </Box>
                  <Box sx={{ minWidth: 0, flex: 1 }}>
                    <Typography
                      sx={{
                        fontWeight: 700,
                        fontSize: 15,
                        lineHeight: 1.35,
                        display: "-webkit-box",
                        WebkitLineClamp: 2,
                        WebkitBoxOrient: "vertical",
                        overflow: "hidden",
                        overflowWrap: "anywhere",
                      }}
                    >
                      {video.title}
                    </Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ mt: 0.25, overflowWrap: "anywhere" }}>
                      {video.channel}
                    </Typography>
                    {active ? <Chip size="small" color="primary" label={t("Playing")} sx={{ mt: 0.75 }} /> : null}
                  </Box>
                </ButtonBase>
                <IconButton
                  component="a"
                  href={watchUrl(video.id)}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={t("Watch on YouTube")}
                  sx={{ alignSelf: "center", width: 44, height: 44, mr: 0.5, flexShrink: 0, color: "text.secondary" }}
                >
                  <ExternalLink size={18} aria-hidden />
                </IconButton>
              </Box>
              {active ? (
                <Box sx={{ mt: 1 }}>
                  <Box
                    sx={{
                      position: "relative",
                      width: "100%",
                      aspectRatio: "16 / 9",
                      borderRadius: 2,
                      overflow: "hidden",
                      bgcolor: "common.black",
                    }}
                  >
                    <Box
                      component="iframe"
                      src={embedUrl(video.id)}
                      title={video.title}
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                      allowFullScreen
                      referrerPolicy="strict-origin-when-cross-origin"
                      sx={{ position: "absolute", inset: 0, width: "100%", height: "100%", border: 0 }}
                    />
                  </Box>
                  <Box sx={{ display: "flex", justifyContent: "space-between", gap: 1, flexWrap: "wrap", mt: 0.5 }}>
                    <MuiButton
                      component="a"
                      href={watchUrl(video.id)}
                      target="_blank"
                      rel="noopener noreferrer"
                      endIcon={<ExternalLink size={14} aria-hidden />}
                      sx={{ minHeight: 44 }}
                    >
                      {t("Watch on YouTube")}
                    </MuiButton>
                    <MuiButton onClick={() => setPlaying(null)} startIcon={<X size={16} aria-hidden />} sx={{ minHeight: 44 }}>
                      {t("Close video")}
                    </MuiButton>
                  </Box>
                </Box>
              ) : null}
            </Box>
          );
        })}
      </Box>
    </SectionCard>
  );
}
