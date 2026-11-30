import DarkModeIcon from "@mui/icons-material/DarkModeOutlined";
import LightModeIcon from "@mui/icons-material/LightModeOutlined";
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
 * the top nav. Demonstrates the "change theme + dark mode very easily" goal.
 */
export function ThemeToggle({ showTypography = true }: { showTypography?: boolean }) {
  const { mode, toggleMode, typography, setTypography } = useColorMode();

  return (
    <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
      {showTypography ? (
        <TextField
          select
          size="small"
          value={typography}
          onChange={(e) => setTypography(e.target.value as TypographyTheme)}
          sx={{ minWidth: 110 }}
          aria-label="Typography theme"
        >
          {TYPO_OPTIONS.map((o) => (
            <MenuItem key={o.value} value={o.value}>
              {o.label}
            </MenuItem>
          ))}
        </TextField>
      ) : null}
      <Tooltip title={mode === "light" ? "Switch to dark" : "Switch to light"}>
        <IconButton onClick={toggleMode} color="inherit" aria-label="Toggle colour mode">
          {mode === "light" ? <DarkModeIcon /> : <LightModeIcon />}
        </IconButton>
      </Tooltip>
    </Box>
  );
}
