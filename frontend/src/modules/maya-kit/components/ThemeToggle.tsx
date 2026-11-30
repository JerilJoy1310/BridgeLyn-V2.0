import { Moon, Sun } from "lucide-react";

import Box from "@mui/material/Box";
import IconButton from "@mui/material/IconButton";
import MenuItem from "@mui/material/MenuItem";
import TextField from "@mui/material/TextField";
import Tooltip from "@mui/material/Tooltip";

import { type TypographyTheme } from "../theme/theme";
import { useColorMode } from "../theme/themeContext";

const TYPO_OPTIONS: { value: TypographyTheme; label: string }[] = [
  { value: "sans", label: "Sans" },
  { value: "serif", label: "Serif" },
  { value: "rounded", label: "Rounded" },
];

/**
 * Theme controls: a dark/light toggle and a typography-theme picker. Drop into
 * the top nav. Icons are Lucide, like the rest of the product.
 */
export function ThemeToggle({ showTypography = true }: { showTypography?: boolean }) {
  const { mode, toggleMode, typography, setTypography } = useColorMode();
  const label = mode === "light" ? "Switch to dark" : "Switch to light";

  return (
    <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
      {showTypography ? (
        <TextField
          select
          size="small"
          value={typography}
          onChange={(e) => setTypography(e.target.value as TypographyTheme)}
          sx={{ minWidth: 110, display: { xs: "none", sm: "inline-flex" } }}
          aria-label="Typography theme"
        >
          {TYPO_OPTIONS.map((o) => (
            <MenuItem key={o.value} value={o.value}>
              {o.label}
            </MenuItem>
          ))}
        </TextField>
      ) : null}
      <Tooltip title={label}>
        <IconButton onClick={toggleMode} color="inherit" aria-label={label} sx={{ width: 44, height: 44 }}>
          {mode === "light" ? <Moon size={20} /> : <Sun size={20} />}
        </IconButton>
      </Tooltip>
    </Box>
  );
}
