import { createContext, useContext } from "react";

import { type ColorMode, type TypographyTheme } from "./theme";

export interface ThemeContextValue {
  mode: ColorMode;
  typography: TypographyTheme;
  setMode: (mode: ColorMode) => void;
  toggleMode: () => void;
  setTypography: (t: TypographyTheme) => void;
}

export const ThemeContext = createContext<ThemeContextValue | undefined>(undefined);

export function useColorMode(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error("useColorMode must be used within <ThemeProvider>");
  return ctx;
}
