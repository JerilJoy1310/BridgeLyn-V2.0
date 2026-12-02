import { useState } from "react";
import { BookMarked, ExternalLink, Trash2 } from "lucide-react";

import {
  Box,
  Card,
  CardContent,
  EmptyState,
  IconButton,
  Link,
  MenuItem,
  Stack,
  TextField,
  ToggleButton,
  ToggleButtonGroup,
  Tooltip,
  Typography,
  useTranslation,
} from "@bridgelyn/maya-kit";

import { researchApi, type ReadingStatus, type SavedPaper } from "../api/research";
import { statusLabel } from "./labels";

export interface ReadingListProps {
  papers: SavedPaper[];
  onChange: (papers: SavedPaper[]) => void;
}

/** Saved papers, each with a reading status and private notes. */
export function ReadingList({ papers, onChange }: ReadingListProps) {
  const { t } = useTranslation("research");
  const [filter, setFilter] = useState<ReadingStatus | "all">("all");
  const shown = filter === "all" ? papers : papers.filter((p) => p.status === filter);

  const patch = async (paper: SavedPaper, changes: Partial<Pick<SavedPaper, "status" | "notes">>) => {
    onChange(papers.map((p) => (p.id === paper.id ? { ...p, ...changes } : p)));
    try {
      await researchApi.update(paper.id, changes);
    } catch {
      onChange(papers); // put it back if the save failed
    }
  };

  const remove = async (paper: SavedPaper) => {
    onChange(papers.filter((p) => p.id !== paper.id));
    try {
      await researchApi.remove(paper.id);
    } catch {
      onChange(papers);
    }
  };

  if (!papers.length) {
    return (
      <Card>
        <EmptyState
          icon={BookMarked}
          title={t("Your reading list is empty")}
          description={t("Save papers from your searches. Track what you're reading and keep notes on each.")}
        />
      </Card>
    );
  }

  return (
    <Stack spacing={1.5}>
      <ToggleButtonGroup
        exclusive
        size="small"
        value={filter}
        onChange={(_, value: ReadingStatus | "all" | null) => value && setFilter(value)}
        aria-label={t("Filter by status")}
        sx={{ flexWrap: "wrap", "& .MuiToggleButton-root": { minHeight: 40, px: 1.75, textTransform: "none", fontWeight: 600 } }}
      >
        {(["all", "to_read", "reading", "done"] as const).map((status) => (
          <ToggleButton key={status} value={status}>
            {statusLabel(t, status)} ({status === "all" ? papers.length : papers.filter((p) => p.status === status).length})
          </ToggleButton>
        ))}
      </ToggleButtonGroup>
      {shown.map((paper) => (
        <Card key={paper.id}>
          <CardContent sx={{ p: { xs: 2.5, sm: 3 }, display: "flex", flexDirection: "column", gap: 1.25 }}>
            <Box sx={{ display: "flex", gap: 1, alignItems: "flex-start" }}>
              <Box sx={{ flex: 1, minWidth: 0 }}>
                <Typography component="h3" lang="en" sx={{ fontWeight: 700, fontSize: 16, lineHeight: 1.35 }}>
                  {paper.url ? (
                    <Link href={paper.url} target="_blank" rel="noopener noreferrer" color="inherit">
                      {paper.title}{" "}
                      <Box component="span" sx={{ display: "inline-flex", verticalAlign: "middle", color: "primary.main" }} aria-hidden>
                        <ExternalLink size={14} />
                      </Box>
                    </Link>
                  ) : (
                    paper.title
                  )}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  {[paper.authors.slice(0, 3).join(", "), paper.year, paper.venue].filter(Boolean).join(" · ")}
                </Typography>
              </Box>
              <Tooltip title={t("Remove from list")}>
                <IconButton aria-label={t("Remove from list")} onClick={() => void remove(paper)} sx={{ width: 44, height: 44 }}>
                  <Trash2 size={18} />
                </IconButton>
              </Tooltip>
            </Box>
            <Box sx={{ display: "flex", gap: 1.25, flexWrap: "wrap" }}>
              <TextField
                select
                label={t("Status")}
                value={paper.status}
                onChange={(e) => void patch(paper, { status: e.target.value as ReadingStatus })}
                sx={{ width: { xs: "100%", sm: 160 } }}
              >
                {(["to_read", "reading", "done"] as const).map((status) => (
                  <MenuItem key={status} value={status}>
                    {statusLabel(t, status)}
                  </MenuItem>
                ))}
              </TextField>
              <NotesField
                initial={paper.notes}
                label={t("My notes")}
                onSave={(notes) => void patch(paper, { notes })}
              />
            </Box>
          </CardContent>
        </Card>
      ))}
    </Stack>
  );
}

function NotesField({ initial, label, onSave }: { initial: string; label: string; onSave: (notes: string) => void }) {
  const [value, setValue] = useState(initial);
  return (
    <TextField
      label={label}
      value={value}
      onChange={(e) => setValue(e.target.value)}
      onBlur={() => value !== initial && onSave(value)}
      multiline
      minRows={1}
      sx={{ flex: "1 1 240px" }}
      slotProps={{ htmlInput: { maxLength: 2000, sx: { fontSize: { xs: 16, sm: 14 } } } }}
    />
  );
}
