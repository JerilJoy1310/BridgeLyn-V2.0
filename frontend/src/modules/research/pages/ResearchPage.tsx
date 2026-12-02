import { useEffect, useState } from "react";
import { ArrowRight, BookMarked, GraduationCap, Search } from "lucide-react";
import { Link as RouterLink } from "react-router-dom";

import { DashboardShell } from "@bridgelyn/auth";
import {
  Alert,
  Box,
  Card,
  Chip,
  EmptyState,
  FormControlLabel,
  Grid,
  HeroMark,
  HeroPanel,
  MenuItem,
  MuiButton,
  PeopleScene,
  SectionCard,
  Skeleton,
  Stack,
  Stamp,
  Switch,
  Tab,
  Tabs,
  TextField,
  Trans,
  Typography,
  useTranslation,
} from "@bridgelyn/maya-kit";

import { researchApi, type SavedPaper, type SearchResult, type Work } from "../api/research";
import { CollaborationsCard } from "../components/CollaborationsCard";
import { ProfileCard } from "../components/ProfileCard";
import { ReadingList } from "../components/ReadingList";
import { WorkCard } from "../components/WorkCard";

const STARTERS = [
  "machine learning in agriculture",
  "natural language processing for Indian languages",
  "learning outcomes in engineering education",
  "renewable energy storage",
  "public health in India",
];

const YEARS = [2025, 2023, 2020, 2015];

/**
 * Research hub (ADR-029): search 250M+ scholarly works through OpenAlex,
 * keep a reading list with notes, have Jo explain an abstract in your
 * language, link ORCID and Google Scholar, and find research collaborators.
 */
export function ResearchPage() {
  const { t } = useTranslation("research");
  const [tab, setTab] = useState<"find" | "list">("find");
  const [query, setQuery] = useState("");
  const [openOnly, setOpenOnly] = useState(true);
  const [fromYear, setFromYear] = useState<number | "">("");
  const [result, setResult] = useState<SearchResult | null>(null);
  const [searched, setSearched] = useState("");
  const [searching, setSearching] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [papers, setPapers] = useState<SavedPaper[] | null>(null);
  const [interests, setInterests] = useState<string[]>([]);

  useEffect(() => {
    researchApi
      .readingList()
      .then(setPapers)
      .catch(() => setPapers([]));
  }, []);

  const run = async (q: string, page = 1) => {
    const text = q.trim();
    if (text.length < 2) return;
    setSearching(true);
    setError(null);
    try {
      const found = await researchApi.search({ q: text, oa: openOnly, fromYear: fromYear || null, page });
      setResult((prev) =>
        page > 1 && prev ? { ...found, results: [...prev.results, ...found.results] } : found,
      );
      setSearched(text);
    } catch (err) {
      const status = (err as { response?: { status?: number } })?.response?.status;
      setError(
        status === 503
          ? t("Paper search is unavailable right now. Try again in a minute.")
          : t("The search didn't go through. Try again."),
      );
    } finally {
      setSearching(false);
    }
  };

  const save = async (work: Work) => {
    try {
      const paper = await researchApi.save(work);
      setPapers((prev) => [paper, ...(prev ?? [])]);
    } catch {
      // Already saved elsewhere: mark it saved all the same.
    }
    setResult((prev) =>
      prev ? { ...prev, results: prev.results.map((w) => (w.work_id === work.work_id ? { ...w, saved: true } : w)) } : prev,
    );
  };

  const starters = interests.length ? interests.slice(0, 5) : STARTERS;
  const reading = papers?.filter((p) => p.status === "reading").length ?? null;
  const done = papers?.filter((p) => p.status === "done").length ?? null;
  const more = result && result.results.length < result.count && result.page < 20;

  return (
    <DashboardShell
      title={t("Research")}
      description={t("Find open papers, keep a reading list, and team up on research, with Jo to explain any abstract in plain words.")}
    >
      <Stack spacing={2.5}>
        <HeroPanel
          accent="jo"
          eyebrow={t("Research hub")}
          title={<Trans t={t} i18nKey="Read the <mark>science</mark>. Then add to it." components={{ mark: <HeroMark>{""}</HeroMark> }} />}
          description={t("Search over 250 million scholarly works from OpenAlex, free and open. Save what matters and keep notes as you read.")}
          loading={papers === null}
          stats={[
            { label: t("Saved"), value: papers ? papers.length : null },
            { label: t("Reading"), value: reading },
            { label: t("Done"), value: done },
          ]}
          aside={
            <PeopleScene
              seeds={["ananya", "dev", "zoya"]}
              badge={
                <Stamp tone="ai" onDark tilt={-3}>
                  {t("Open science")}
                </Stamp>
              }
            />
          }
        />

        <Grid container spacing={2.5}>
          <Grid size={{ xs: 12, lg: 8 }}>
            <Stack spacing={2}>
              <Tabs
                value={tab}
                onChange={(_, value: "find" | "list") => setTab(value)}
                variant="scrollable"
                allowScrollButtonsMobile
                aria-label={t("Research")}
                sx={{ "& .MuiTab-root": { minHeight: 48, textTransform: "none", fontWeight: 700, fontSize: 15 } }}
              >
                <Tab value="find" label={t("Find papers")} icon={<Search size={16} />} iconPosition="start" />
                <Tab
                  value="list"
                  label={papers ? t("Reading list ({{n}})", { n: papers.length }) : t("Reading list")}
                  icon={<BookMarked size={16} />}
                  iconPosition="start"
                />
              </Tabs>

              {tab === "find" ? (
                <Stack spacing={2}>
                  <Card>
                    <Box
                      component="form"
                      role="search"
                      onSubmit={(e) => {
                        e.preventDefault();
                        void run(query);
                      }}
                      sx={{ p: { xs: 2.5, sm: 3 }, display: "flex", flexDirection: "column", gap: 1.5 }}
                    >
                      <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap" }}>
                        <TextField
                          label={t("Topic, question or keywords")}
                          value={query}
                          onChange={(e) => setQuery(e.target.value)}
                          sx={{ flex: "1 1 240px" }}
                          slotProps={{ htmlInput: { maxLength: 200, sx: { fontSize: { xs: 16, sm: 14 } } } }}
                        />
                        <MuiButton
                          type="submit"
                          variant="contained"
                          disabled={searching || query.trim().length < 2}
                          startIcon={<Search size={16} />}
                          sx={{ minHeight: 44, flex: { xs: "1 1 100%", sm: "0 0 auto" } }}
                        >
                          {t("Search")}
                        </MuiButton>
                      </Box>
                      <Box sx={{ display: "flex", gap: 2, alignItems: "center", flexWrap: "wrap" }}>
                        <FormControlLabel
                          control={<Switch checked={openOnly} onChange={(e) => setOpenOnly(e.target.checked)} />}
                          label={t("Free to read only")}
                          sx={{ minHeight: 44, mr: 0 }}
                        />
                        <TextField
                          select
                          label={t("Published since")}
                          value={fromYear}
                          onChange={(e) => setFromYear(e.target.value === "" ? "" : Number(e.target.value))}
                          sx={{ minWidth: 200 }}
                        >
                          <MenuItem value="">{t("Any year")}</MenuItem>
                          {YEARS.map((year) => (
                            <MenuItem key={year} value={year}>
                              {year}
                            </MenuItem>
                          ))}
                        </TextField>
                      </Box>
                      {!result ? (
                        <Box>
                          <Typography variant="caption" color="text.secondary" sx={{ display: "block", mb: 0.75 }}>
                            {interests.length ? t("From your interests") : t("Try one of these")}
                          </Typography>
                          <Box sx={{ display: "flex", gap: 0.75, flexWrap: "wrap" }}>
                            {starters.map((s) => (
                              <Chip
                                key={s}
                                label={s}
                                variant="outlined"
                                clickable
                                onClick={() => {
                                  setQuery(s);
                                  void run(s);
                                }}
                                sx={{ minHeight: 36 }}
                              />
                            ))}
                          </Box>
                        </Box>
                      ) : null}
                    </Box>
                  </Card>

                  {error ? <Alert severity="error">{error}</Alert> : null}

                  {searching && !result ? (
                    <Stack spacing={1.5}>
                      <Skeleton variant="rounded" height={160} />
                      <Skeleton variant="rounded" height={160} />
                    </Stack>
                  ) : result ? (
                    <Stack spacing={1.5}>
                      <Typography variant="body2" color="text.secondary" aria-live="polite">
                        {t("{{n}} papers for “{{q}}”", { n: result.count.toLocaleString(), q: searched })}
                      </Typography>
                      {result.results.length === 0 ? (
                        <Card>
                          <EmptyState
                            icon={Search}
                            title={t("No papers found")}
                            description={t("Try fewer or broader words, or turn off “Free to read only”.")}
                          />
                        </Card>
                      ) : (
                        result.results.map((work) => <WorkCard key={work.work_id} work={work} onSave={save} />)
                      )}
                      {more ? (
                        <MuiButton
                          variant="outlined"
                          color="inherit"
                          disabled={searching}
                          onClick={() => void run(searched, result.page + 1)}
                          sx={{ minHeight: 44, alignSelf: "center" }}
                        >
                          {searching ? t("Loading…") : t("Show more papers")}
                        </MuiButton>
                      ) : null}
                      <Typography variant="caption" color="text.secondary">
                        {t("Paper data from OpenAlex (CC0).")}
                      </Typography>
                    </Stack>
                  ) : null}
                </Stack>
              ) : papers === null ? (
                <Skeleton variant="rounded" height={200} />
              ) : (
                <ReadingList papers={papers} onChange={setPapers} />
              )}
            </Stack>
          </Grid>

          <Grid size={{ xs: 12, lg: 4 }}>
            <Stack spacing={2.5}>
              <SectionCard title={t("New to research?")} icon={GraduationCap}>
                <Typography variant="body2" color="text.secondary" sx={{ mb: 1.5 }}>
                  {t("Learn to read a paper, run a literature review and write up a study, with a check after every lesson.")}
                </Typography>
                <MuiButton
                  component={RouterLink}
                  to="/learn/paths/research-foundations"
                  variant="outlined"
                  color="inherit"
                  endIcon={<ArrowRight size={16} />}
                  sx={{ minHeight: 44 }}
                >
                  {t("Open the Research Foundations path")}
                </MuiButton>
              </SectionCard>
              <ProfileCard onInterests={setInterests} />
              <CollaborationsCard />
            </Stack>
          </Grid>
        </Grid>
      </Stack>
    </DashboardShell>
  );
}
