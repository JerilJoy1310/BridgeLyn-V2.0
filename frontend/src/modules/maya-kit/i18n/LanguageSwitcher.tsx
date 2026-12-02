import { useId, useState } from "react";
import { Check, ChevronDown, Languages } from "lucide-react";
import { useTranslation } from "react-i18next";

import Box from "@mui/material/Box";
import ButtonBase from "@mui/material/ButtonBase";
import Menu from "@mui/material/Menu";
import MenuItem from "@mui/material/MenuItem";
import Typography from "@mui/material/Typography";
import { alpha, useTheme } from "@mui/material/styles";

import { brand, semantic } from "../theme/tokens";
import { currentLanguage, setLanguage } from "./i18n";
import { languageFor, LANGUAGES, type LanguageCode } from "./languages";

export interface LanguageSwitcherProps {
  /** Called after the app has switched, e.g. to save the choice to the profile. */
  onChange?: (code: LanguageCode) => void;
  /**
   * `icon`: a 44 px icon button (top bars on small screens).
   * `label`: icon plus the language's own name.
   * `row`: a full-width row with a caption (drawers and menus).
   */
  display?: "icon" | "label" | "row";
  /** Sits on a deep ground (the marketing nav over the dark hero). */
  onDark?: boolean;
  sx?: React.ComponentProps<typeof Box>["sx"];
}

/**
 * Maya Kit LanguageSwitcher (ADR-029) — English and eleven Indian languages,
 * each listed in its own script so people can find theirs without reading
 * English.
 */
export function LanguageSwitcher({ onChange, display = "label", onDark, sx }: LanguageSwitcherProps) {
  const { t, i18n } = useTranslation();
  const theme = useTheme();
  const menuId = useId();
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  const [busy, setBusy] = useState(false);
  const active = languageFor(i18n.resolvedLanguage ?? currentLanguage());
  const dark = onDark ?? theme.palette.mode === "dark";
  const s = semantic[dark ? "dark" : "light"];
  const fg = onDark ? brand.white : s.text;

  const choose = async (code: LanguageCode) => {
    setAnchor(null);
    if (code === active.code) return;
    setBusy(true);
    try {
      await setLanguage(code);
      onChange?.(code);
    } finally {
      setBusy(false);
    }
  };

  const label = t("Language");
  const trigger =
    display === "row" ? (
      <ButtonBase
        onClick={(e) => setAnchor(e.currentTarget)}
        aria-haspopup="menu"
        aria-controls={anchor ? menuId : undefined}
        aria-expanded={anchor ? "true" : undefined}
        aria-busy={busy || undefined}
        sx={{
          width: "100%",
          minHeight: 44,
          px: 1.5,
          gap: 1.25,
          justifyContent: "flex-start",
          borderRadius: "10px",
          color: fg,
          "&:hover": { bgcolor: alpha(fg, 0.06) },
          "&.Mui-focusVisible": { outline: `2px solid ${s.focus}`, outlineOffset: -2 },
        }}
      >
        <Languages size={18} aria-hidden />
        <Box sx={{ textAlign: "left", flex: 1, minWidth: 0 }}>
          <Typography component="span" sx={{ display: "block", fontSize: 11, fontWeight: 700, letterSpacing: "0.1em", textTransform: "uppercase", color: s.textMuted }}>
            {label}
          </Typography>
          <Typography component="span" lang={active.code} sx={{ display: "block", fontSize: 14, fontWeight: 600 }}>
            {active.native}
          </Typography>
        </Box>
        <ChevronDown size={16} aria-hidden />
      </ButtonBase>
    ) : (
      <ButtonBase
        onClick={(e) => setAnchor(e.currentTarget)}
        aria-label={`${label}: ${active.native}`}
        aria-haspopup="menu"
        aria-controls={anchor ? menuId : undefined}
        aria-expanded={anchor ? "true" : undefined}
        aria-busy={busy || undefined}
        sx={{
          minHeight: 44,
          minWidth: 44,
          px: display === "label" ? 1.5 : 0,
          gap: 0.75,
          borderRadius: 999,
          color: fg,
          fontSize: 14,
          fontWeight: 600,
          "&:hover": { bgcolor: alpha(fg, onDark ? 0.1 : 0.06) },
          "&.Mui-focusVisible": { outline: `2px solid ${onDark ? brand.proof : s.focus}`, outlineOffset: 2 },
        }}
      >
        <Languages size={20} aria-hidden />
        {display === "label" ? (
          <Box component="span" lang={active.code} sx={{ whiteSpace: "nowrap" }}>
            {active.native}
          </Box>
        ) : null}
      </ButtonBase>
    );

  return (
    <Box sx={{ display: "inline-flex", ...(display === "row" ? { width: "100%" } : null), ...sx }}>
      {trigger}
      <Menu
        id={menuId}
        anchorEl={anchor}
        open={Boolean(anchor)}
        onClose={() => setAnchor(null)}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
        transformOrigin={{ vertical: "top", horizontal: "right" }}
        slotProps={{ paper: { sx: { minWidth: 220, maxHeight: "min(70vh, 560px)" } }, list: { "aria-label": label } }}
      >
        {LANGUAGES.map((language) => {
          const selected = language.code === active.code;
          return (
            <MenuItem
              key={language.code}
              selected={selected}
              onClick={() => void choose(language.code)}
              sx={{ minHeight: 44, gap: 1.5 }}
            >
              <Box sx={{ flex: 1, minWidth: 0 }}>
                <Typography component="span" lang={language.code} sx={{ display: "block", fontSize: 15, fontWeight: selected ? 700 : 500 }}>
                  {language.native}
                </Typography>
                {language.code !== "en" ? (
                  <Typography component="span" sx={{ display: "block", fontSize: 12, color: "text.secondary" }}>
                    {language.english}
                  </Typography>
                ) : null}
              </Box>
              {selected ? <Check size={16} aria-hidden /> : null}
            </MenuItem>
          );
        })}
      </Menu>
    </Box>
  );
}
