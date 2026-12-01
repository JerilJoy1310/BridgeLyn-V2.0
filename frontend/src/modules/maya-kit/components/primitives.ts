/**
 * Curated MUI primitives re-exported through Maya Kit (ADR-020).
 *
 * App code imports layout + display primitives from `@bridgelyn/maya-kit` only,
 * never `@mui/material` directly — preserving the single-import-surface rule and
 * giving one seam to restyle/swap later. Opinionated components (Button, Field,
 * ThemeToggle, nav) are branded wrappers; these are pass-through.
 */
export { default as Box } from "@mui/material/Box";
export { default as Stack } from "@mui/material/Stack";
export { default as Grid } from "@mui/material/Grid";
export { default as Container } from "@mui/material/Container";
export { default as Typography } from "@mui/material/Typography";
export { default as Paper } from "@mui/material/Paper";
export { default as Card } from "@mui/material/Card";
export { default as CardContent } from "@mui/material/CardContent";
export { default as CardHeader } from "@mui/material/CardHeader";
export { default as CardActions } from "@mui/material/CardActions";
export { default as Divider } from "@mui/material/Divider";
export { default as Chip } from "@mui/material/Chip";
export { default as Avatar } from "@mui/material/Avatar";
export { default as Alert } from "@mui/material/Alert";
export { default as MenuItem } from "@mui/material/MenuItem";
export { default as Select } from "@mui/material/Select";
export { default as TextField } from "@mui/material/TextField";
export { default as InputLabel } from "@mui/material/InputLabel";
export { default as FormControl } from "@mui/material/FormControl";
export { default as IconButton } from "@mui/material/IconButton";
// Unstyled clickable surface: whole-row buttons in lists.
export { default as ButtonBase } from "@mui/material/ButtonBase";
// Raw MUI Button: for links (`component={Link}`) and palette colours. Forms keep using `Button`.
export { default as MuiButton } from "@mui/material/Button";
export { default as Tooltip } from "@mui/material/Tooltip";
export { default as Menu } from "@mui/material/Menu";
export { default as Tabs } from "@mui/material/Tabs";
export { default as Tab } from "@mui/material/Tab";
export { default as List } from "@mui/material/List";
export { default as ListItem } from "@mui/material/ListItem";
export { default as ListItemButton } from "@mui/material/ListItemButton";
export { default as ListItemIcon } from "@mui/material/ListItemIcon";
export { default as ListItemText } from "@mui/material/ListItemText";
export { default as CircularProgress } from "@mui/material/CircularProgress";
export { default as Dialog } from "@mui/material/Dialog";
export { default as DialogTitle } from "@mui/material/DialogTitle";
export { default as DialogContent } from "@mui/material/DialogContent";
export { default as DialogActions } from "@mui/material/DialogActions";
export { default as Link } from "@mui/material/Link";
export { default as Rating } from "@mui/material/Rating";
export { default as LinearProgress } from "@mui/material/LinearProgress";
export { default as Skeleton } from "@mui/material/Skeleton";
export { default as Badge } from "@mui/material/Badge";
export { default as Switch } from "@mui/material/Switch";
export { default as FormControlLabel } from "@mui/material/FormControlLabel";
export { default as ToggleButton } from "@mui/material/ToggleButton";
export { default as ToggleButtonGroup } from "@mui/material/ToggleButtonGroup";
