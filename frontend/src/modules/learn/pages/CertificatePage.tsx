import { useEffect, useState } from "react";
import { Award, Copy, Printer, Share2 } from "lucide-react";
import { Link as RouterLink, useParams } from "react-router-dom";

import {
  Alert,
  Box,
  Brand,
  brand,
  Card,
  Chip,
  Container,
  EmptyState,
  fonts,
  MuiButton,
  Skeleton,
  Stack,
  Typography,
  useTranslation,
} from "@bridgelyn/maya-kit";

import { learnApi, type Certificate } from "../api/learn";
import { duration, levelLabel } from "../components/labels";

function linkedInUrl(certificate: Certificate, url: string): string {
  const issued = new Date(certificate.issued_at);
  const params = new URLSearchParams({
    startTask: "CERTIFICATION_NAME",
    name: certificate.path.title,
    organizationName: "Bridgelyn",
    issueYear: String(issued.getFullYear()),
    issueMonth: String(issued.getMonth() + 1),
    certUrl: url,
    certId: certificate.code,
  });
  return `https://www.linkedin.com/profile/add?${params.toString()}`;
}

/**
 * A Learn certificate (ADR-031), public so anyone with the link can verify it.
 * Shows the holder's name, the path and its skills, and how many of the path's
 * projects a mentor approved. Prints cleanly to PDF.
 */
export function CertificatePage() {
  const { code = "" } = useParams();
  const { t, i18n } = useTranslation("learn");
  const [certificate, setCertificate] = useState<Certificate | null>(null);
  const [missing, setMissing] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    let live = true;
    learnApi
      .certificate(code)
      .then((data) => live && setCertificate(data))
      .catch(() => live && setMissing(true));
    return () => {
      live = false;
    };
  }, [code]);

  const url = typeof window === "undefined" ? "" : `${window.location.origin}/certificates/${certificate?.code ?? code}`;
  const issued = certificate
    ? new Intl.DateTimeFormat(`${i18n.language}-u-nu-latn`, { dateStyle: "long" }).format(new Date(certificate.issued_at))
    : "";

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  };

  return (
    <Box sx={{ minHeight: "100vh", bgcolor: "background.default", py: { xs: 3, sm: 5 }, "@media print": { bgcolor: "background.paper", py: 0 } }}>
      <Container maxWidth="md">
        <Stack spacing={3}>
          <Box component={RouterLink} to="/" sx={{ textDecoration: "none", alignSelf: "center", "@media print": { display: "none" } }}>
            <Brand component="div" align="center" />
          </Box>

          {missing ? (
            <Card>
              <EmptyState
                icon={Award}
                title={t("We couldn't find a certificate with that ID.")}
                description={t("Check the link, or ask the holder to share it again.")}
              />
            </Card>
          ) : !certificate ? (
            <Skeleton variant="rounded" height={420} />
          ) : (
            <>
              <Card
                component="article"
                aria-label={t("Certificate of completion")}
                sx={{
                  position: "relative",
                  p: { xs: 2.5, sm: 5 },
                  border: "6px double",
                  borderColor: brand.deep,
                  textAlign: "center",
                  boxShadow: "none",
                  "@media print": { breakInside: "avoid" },
                }}
              >
                <Stack spacing={{ xs: 1.5, sm: 2 }} sx={{ alignItems: "center" }}>
                  <Brand component="div" align="center" variant="dark" />
                  <Typography sx={{ textTransform: "uppercase", letterSpacing: "0.14em", fontWeight: 800, fontSize: { xs: 13, sm: 15 }, color: "text.secondary" }}>
                    {t("Certificate of completion")}
                  </Typography>
                  <Typography color="text.secondary">{t("This certifies that")}</Typography>
                  <Typography component="h1" sx={{ fontFamily: fonts.display, fontWeight: 800, fontSize: { xs: 26, sm: 36 }, lineHeight: 1.15, wordBreak: "break-word" }}>
                    {certificate.holder_name || t("Bridgelyn learner")}
                  </Typography>
                  <Typography color="text.secondary">{t("passed every lesson check in")}</Typography>
                  <Typography component="p" sx={{ fontWeight: 800, fontSize: { xs: 20, sm: 24 }, lineHeight: 1.2 }}>
                    {certificate.path.title}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {duration(t, certificate.path.hours * 60)} · {levelLabel(t, certificate.path.level)}
                  </Typography>
                  <Box
                    aria-hidden
                    sx={{ width: 64, height: 64, borderRadius: "50%", bgcolor: brand.proof, color: brand.deep, display: "grid", placeItems: "center", my: 0.5 }}
                  >
                    <Award size={34} />
                  </Box>
                  {certificate.skills.length ? (
                    <Box sx={{ width: "100%" }}>
                      <Typography sx={{ fontWeight: 800, fontSize: 14, mb: 1 }}>{t("Skills covered")}</Typography>
                      <Box sx={{ display: "flex", gap: 0.75, flexWrap: "wrap", justifyContent: "center" }}>
                        {certificate.skills.map((skill) => (
                          <Chip key={skill} size="small" variant="outlined" label={skill} />
                        ))}
                      </Box>
                    </Box>
                  ) : null}
                  {certificate.projects.total ? (
                    <Typography variant="body2">
                      {t("Projects approved by a mentor: {{approved}} of {{total}}", certificate.projects)}
                    </Typography>
                  ) : null}
                  <Box sx={{ pt: 1, borderTop: "1px solid", borderColor: "divider", width: "100%" }}>
                    <Typography variant="body2" color="text.secondary">
                      {t("Issued {{date}}", { date: issued })} · {t("Certificate ID {{code}}", { code: certificate.code })}
                    </Typography>
                    <Typography variant="caption" color="text.secondary" sx={{ wordBreak: "break-all" }}>
                      {t("Verify at {{url}}", { url })}
                    </Typography>
                  </Box>
                </Stack>
              </Card>

              <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap", justifyContent: "center", "@media print": { display: "none" } }}>
                <MuiButton variant="contained" startIcon={<Printer size={16} />} onClick={() => window.print()} sx={{ minHeight: 44 }}>
                  {t("Print or save as PDF")}
                </MuiButton>
                <MuiButton
                  variant="outlined"
                  startIcon={<Share2 size={16} />}
                  href={linkedInUrl(certificate, url)}
                  target="_blank"
                  rel="noopener noreferrer"
                  sx={{ minHeight: 44 }}
                >
                  {t("Add to LinkedIn")}
                </MuiButton>
                <MuiButton variant="text" startIcon={<Copy size={16} />} onClick={() => void copy()} sx={{ minHeight: 44 }}>
                  {copied ? t("Link copied") : t("Copy link")}
                </MuiButton>
              </Box>
              {copied ? (
                <Alert severity="success" onClose={() => setCopied(false)} sx={{ "@media print": { display: "none" } }}>
                  {t("Link copied")}
                </Alert>
              ) : null}
            </>
          )}
        </Stack>
      </Container>
    </Box>
  );
}
