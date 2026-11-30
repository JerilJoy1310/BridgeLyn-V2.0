import { useEffect, useMemo, useState } from "react";

import CssBaseline from "@mui/material/CssBaseline";
import { StyledEngineProvider, ThemeProvider as MuiThemeProvider } from "@mui/material/styles";

import { type ColorMode, type TypographyTheme, buildTheme } from "./theme";
import { ThemeContext, type ThemeContextValue } from "./themeContext";

/**
 * Maya Kit theme provider (ADR-020). Owns colour mode + typography theme,
 * persists both to localStorage, and seeds the initial mode from the OS
 * preference. `StyledEngineProvider injectFirst` keeps MUI's styles first in the
 * cascade so Tailwind utilities can still override during the migration.
 */

const MODE_KEY = "maya.colorMode";
const TYPO_KEY = "maya.typography";

function initialMode(): ColorMode {
  const stored = localStorage.getItem(MODE_KEY);
  if (stored === "light" || stored === "dark") return stored;
  return window.matchMedia?.("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

function initialTypography(): TypographyTheme {
  const stored = localStorage.getItem(TYPO_KEY);
  if (stored === "sans" || stored === "serif" || stored === "rounded") return stored;
  return "sans";
}

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [mode, setModeState] = useState<ColorMode>(initialMode);
  const [typography, setTypographyState] = useState<TypographyTheme>(initialTypography);

  useEffect(() => {
    localStorage.setItem(MODE_KEY, mode);
    document.documentElement.setAttribute("data-theme", mode);
  }, [mode]);

  useEffect(() => {
    localStorage.setItem(TYPO_KEY, typography);
    document.documentElement.setAttribute("data-typography", typography);
  }, [typography]);

  const theme = useMemo(() => buildTheme(mode, typography), [mode, typography]);

  const value = useMemo<ThemeContextValue>(
    () => ({
      mode,
      typography,
      setMode: setModeState,
      toggleMode: () => setModeState((m) => (m === "light" ? "dark" : "light")),
      setTypography: setTypographyState,
    }),
    [mode, typography],
  );

  return (
    <ThemeContext.Provider value={value}>
      <StyledEngineProvider injectFirst>
        <MuiThemeProvider theme={theme}>
          <CssBaseline />
          {children}
        </MuiThemeProvider>
      </StyledEngineProvider>
    </ThemeContext.Provider>
  );
}
