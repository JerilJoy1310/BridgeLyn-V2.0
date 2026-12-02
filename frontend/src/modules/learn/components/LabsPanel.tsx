import type { ReactNode } from "react";
import { ArrowRight, ExternalLink, FlaskConical, Globe, Laptop, Sparkles } from "lucide-react";
import { Link as RouterLink } from "react-router-dom";

import { Box, ButtonBase, Chip, SectionCard, Typography, useTranslation } from "@bridgelyn/maya-kit";

import type { Lab } from "../api/learn";
import { labKindLabel } from "./labels";

const ROW_SX = {
  width: "100%",
  textAlign: "left",
  display: "flex",
  alignItems: "flex-start",
  justifyContent: "flex-start",
  gap: 1.25,
  p: 1.5,
  minHeight: 44,
  border: "1px solid",
  borderColor: "divider",
  borderRadius: 2,
  "&:hover": { bgcolor: "action.hover" },
  "&.Mui-focusVisible": { bgcolor: "action.focus" },
} as const;

function LabLink({ lab, children }: { lab: Lab; children: ReactNode }) {
  if (lab.kind === "bridgelyn") {
    return (
      <ButtonBase component={RouterLink} to={lab.url} sx={ROW_SX}>
        {children}
      </ButtonBase>
    );
  }
  return (
    <ButtonBase component="a" href={lab.url} target="_blank" rel="noopener noreferrer" sx={ROW_SX}>
      {children}
    </ButtonBase>
  );
}

/** Free hands-on labs for a path (ADR-030): browser sandboxes, free apps and Bridgelyn's own practice. */
export function LabsPanel({ labs }: { labs: Lab[] }) {
  const { t } = useTranslation("learn");
  if (!labs.length) return null;
  return (
    <SectionCard
      title={t("Free labs")}
      subtitle={t("Practise hands-on at no cost, in your browser or on your own computer.")}
      icon={FlaskConical}
    >
      <Box component="ul" sx={{ m: 0, p: 0, listStyle: "none", display: "grid", gap: 1.25 }}>
        {labs.map((lab) => {
          const Icon = lab.kind === "local" ? Laptop : lab.kind === "bridgelyn" ? Sparkles : Globe;
          return (
            <Box component="li" key={lab.url}>
              <LabLink lab={lab}>
                <Box sx={{ display: "flex", color: "primary.main", mt: "2px", flexShrink: 0 }} aria-hidden>
                  <Icon size={20} />
                </Box>
                <Box sx={{ flex: 1, minWidth: 0 }}>
                  <Typography sx={{ fontWeight: 700, fontSize: 15 }}>{lab.title}</Typography>
                  <Typography variant="body2" color="text.secondary">
                    {lab.note}
                  </Typography>
                  <Box sx={{ display: "flex", gap: 0.75, mt: 0.75, flexWrap: "wrap" }}>
                    <Chip size="small" label={labKindLabel(t, lab.kind)} />
                    <Chip size="small" variant="outlined" color="success" label={t("Free")} />
                  </Box>
                </Box>
                <Box sx={{ display: "flex", color: "text.secondary", mt: "2px" }} aria-hidden>
                  {lab.kind === "bridgelyn" ? <ArrowRight size={18} /> : <ExternalLink size={16} />}
                </Box>
              </LabLink>
            </Box>
          );
        })}
      </Box>
    </SectionCard>
  );
}
