import { Check, X } from "lucide-react";

import { Box, ButtonBase, Typography, semantic } from "@bridgelyn/maya-kit";

export interface OptionListProps {
  name: string;
  options: string[];
  value: number | null;
  onChange?: (index: number) => void;
  /** After marking: the right answer, shown green; a wrong pick shows red. */
  answer?: number | null;
  disabled?: boolean;
  /** Language of the option text, when it isn't the page's. */
  lang?: string;
}

/**
 * Answer choices as big, tappable rows (44 px+). Behaves as a radio group:
 * arrow keys move between options, the selected one carries `aria-checked`.
 */
export function OptionList({ name, options, value, onChange, answer = null, disabled, lang }: OptionListProps) {
  const marked = answer !== null && answer !== undefined;
  const move = (from: number, step: number) => {
    const next = (from + step + options.length) % options.length;
    onChange?.(next);
    document.getElementById(`${name}-${next}`)?.focus();
  };
  return (
    <Box role="radiogroup" aria-label={name} sx={{ display: "grid", gap: 1 }}>
      {options.map((option, index) => {
        const selected = value === index;
        const isAnswer = marked && answer === index;
        const wrongPick = marked && selected && !isAnswer;
        return (
          <ButtonBase
            key={index}
            id={`${name}-${index}`}
            role="radio"
            aria-checked={selected}
            tabIndex={selected || (value === null && index === 0) ? 0 : -1}
            disabled={disabled}
            onClick={() => onChange?.(index)}
            onKeyDown={(e) => {
              if (e.key === "ArrowDown" || e.key === "ArrowRight") {
                e.preventDefault();
                move(index, 1);
              } else if (e.key === "ArrowUp" || e.key === "ArrowLeft") {
                e.preventDefault();
                move(index, -1);
              }
            }}
            sx={{
              justifyContent: "flex-start",
              textAlign: "left",
              gap: 1.25,
              minHeight: 48,
              px: 1.75,
              py: 1.25,
              borderRadius: "10px",
              border: "1.5px solid",
              borderColor: isAnswer ? "success.main" : wrongPick ? "error.main" : selected ? "primary.main" : "divider",
              bgcolor: (theme) =>
                isAnswer ? semantic[theme.palette.mode].primarySoft : selected ? theme.palette.action.selected : "transparent",
              transition: "border-color 120ms, background-color 120ms",
              "&:hover": { borderColor: disabled ? undefined : "primary.main" },
              "&.Mui-focusVisible": { outline: "2px solid", outlineColor: "primary.main", outlineOffset: 2 },
              "&.Mui-disabled": { color: "text.primary" },
            }}
          >
            <Box
              aria-hidden
              sx={{
                width: 22,
                height: 22,
                flexShrink: 0,
                borderRadius: "50%",
                border: "2px solid",
                borderColor: isAnswer ? "success.main" : wrongPick ? "error.main" : selected ? "primary.main" : "text.disabled",
                bgcolor: isAnswer ? "success.main" : wrongPick ? "error.main" : selected ? "primary.main" : "transparent",
                color: "background.paper",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              {isAnswer ? <Check size={14} strokeWidth={3} /> : wrongPick ? <X size={14} strokeWidth={3} /> : null}
            </Box>
            <Typography component="span" lang={lang} sx={{ fontSize: 15, lineHeight: 1.45 }}>
              {option}
            </Typography>
          </ButtonBase>
        );
      })}
    </Box>
  );
}
