import { useState } from "react";
import { LogOut, Menu } from "lucide-react";

import AppBar from "@mui/material/AppBar";
import Box from "@mui/material/Box";
import Chip from "@mui/material/Chip";
import Drawer from "@mui/material/Drawer";
import IconButton from "@mui/material/IconButton";
import List from "@mui/material/List";
import ListItemButton from "@mui/material/ListItemButton";
import ListItemIcon from "@mui/material/ListItemIcon";
import ListItemText from "@mui/material/ListItemText";
import ListSubheader from "@mui/material/ListSubheader";
import Toolbar from "@mui/material/Toolbar";
import Tooltip from "@mui/material/Tooltip";
import Typography from "@mui/material/Typography";
import { alpha, useTheme } from "@mui/material/styles";

import { Brand } from "../components/Brand";
import { ThemeToggle } from "../components/ThemeToggle";
import { brand, layout, radius, semantic } from "../theme/tokens";
import { type NavItem } from "./navConfig";

const DRAWER_WIDTH = layout.drawer;

interface AppShellProps {
  title: string;
  description?: string;
  navItems: NavItem[];
  currentPath: string;
  onNavigate: (path: string) => void;
  userLabel?: string;
  onSignOut?: () => void;
  /** Extra top-bar controls (e.g. the notification bell), placed before the theme toggle. */
  actions?: React.ReactNode;
  children?: React.ReactNode;
}

/**
 * Maya Kit AppShell (ADR-020, ADR-024) — Midnight Navy sidebar (permanent from
 * `md`, a drawer below it) + a light top bar + content. Presentational only:
 * navigation is driven by `navItems` + `onNavigate` + `currentPath`, so it stays
 * router-free and lives in the maya-kit leaf. The authenticated DashboardShell
 * (in `auth`) wires user/logout.
 */
export function AppShell({
  title,
  description,
  navItems,
  currentPath,
  onNavigate,
  userLabel,
  onSignOut,
  actions,
  children,
}: AppShellProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const theme = useTheme();
  const navBg = semantic[theme.palette.mode].nav;

  const navList = (
    <Box sx={{ display: "flex", flexDirection: "column", height: "100%", bgcolor: navBg, color: brand.white }}>
      <Box
        sx={{
          height: layout.appbar,
          flexShrink: 0,
          display: "flex",
          alignItems: "center",
          px: 2.5,
          borderBottom: `1px solid ${alpha(brand.white, 0.08)}`,
        }}
      >
        <Brand variant="light" align="left" component="div" />
      </Box>
      <List component="nav" aria-label="Main" sx={{ px: 1.5, py: 1.5, overflowY: "auto", flex: 1 }}>
        {navItems.map((item, index) => {
          const Icon = item.icon;
          const selected = currentPath === item.path;
          // Render a section subheader when the section changes.
          const showSection = item.section && item.section !== navItems[index - 1]?.section;
          return (
            <Box key={item.path}>
              {showSection ? (
                <ListSubheader
                  disableSticky
                  sx={{
                    bgcolor: "transparent",
                    color: alpha(brand.white, 0.6),
                    fontSize: 11,
                    fontWeight: 700,
                    letterSpacing: "0.08em",
                    textTransform: "uppercase",
                    lineHeight: "32px",
                    px: 1.5,
                    mt: index === 0 ? 0 : 1,
                  }}
                >
                  {item.section}
                </ListSubheader>
              ) : null}
              <ListItemButton
                selected={selected}
                disabled={item.soon}
                aria-current={selected ? "page" : undefined}
                onClick={() => {
                  onNavigate(item.path);
                  setMobileOpen(false);
                }}
                sx={{
                  borderRadius: `${radius.control}px`,
                  mb: 0.25,
                  minHeight: 44,
                  px: 1.5,
                  color: alpha(brand.white, 0.82),
                  "& .MuiListItemIcon-root": { color: alpha(brand.white, 0.6), minWidth: 34 },
                  "&:hover": { bgcolor: alpha(brand.white, 0.06) },
                  "&.Mui-selected, &.Mui-selected:hover": {
                    bgcolor: alpha(brand.blue300, 0.18),
                    color: brand.white,
                  },
                  "&.Mui-selected .MuiListItemIcon-root": { color: brand.blue300 },
                  "&.Mui-focusVisible": { outline: `2px solid ${brand.blue300}`, outlineOffset: -2 },
                  "&.Mui-disabled": { opacity: 0.5 },
                }}
              >
                <ListItemIcon>
                  <Icon size={19} />
                </ListItemIcon>
                <ListItemText
                  primary={item.label}
                  slotProps={{ primary: { sx: { fontSize: 14, fontWeight: selected ? 600 : 500 } } }}
                />
                {item.soon ? (
                  <Chip
                    label="Soon"
                    size="small"
                    variant="outlined"
                    sx={{ color: alpha(brand.white, 0.7), borderColor: alpha(brand.white, 0.3), height: 22 }}
                  />
                ) : null}
              </ListItemButton>
            </Box>
          );
        })}
      </List>
    </Box>
  );

  return (
    <Box sx={{ display: "flex", minHeight: "100vh", bgcolor: "background.default" }}>
      <AppBar
        position="fixed"
        color="default"
        sx={{
          width: { md: `calc(100% - ${DRAWER_WIDTH}px)` },
          ml: { md: `${DRAWER_WIDTH}px` },
          bgcolor: "background.paper",
          color: "text.primary",
          borderBottom: "1px solid",
          borderColor: "divider",
        }}
      >
        <Toolbar sx={{ gap: 1, minHeight: { xs: layout.appbar, sm: layout.appbar } }}>
          <IconButton
            edge="start"
            onClick={() => setMobileOpen(true)}
            sx={{ display: { md: "none" }, width: 44, height: 44 }}
            aria-label="Open navigation"
          >
            <Menu size={22} />
          </IconButton>
          <Typography variant="h6" sx={{ flexGrow: 1, fontSize: { xs: "1rem", sm: "1.0625rem" } }} noWrap>
            {title}
          </Typography>
          {actions}
          <ThemeToggle />
          {userLabel ? (
            <Typography variant="body2" color="text.secondary" sx={{ display: { xs: "none", md: "block" } }} noWrap>
              {userLabel}
            </Typography>
          ) : null}
          {onSignOut ? (
            <Tooltip title="Sign out">
              <IconButton onClick={onSignOut} aria-label="Sign out" sx={{ width: 44, height: 44 }}>
                <LogOut size={20} />
              </IconButton>
            </Tooltip>
          ) : null}
        </Toolbar>
      </AppBar>

      {/* Permanent sidebar on desktop */}
      <Drawer
        variant="permanent"
        sx={{
          display: { xs: "none", md: "block" },
          width: DRAWER_WIDTH,
          flexShrink: 0,
          "& .MuiDrawer-paper": { width: DRAWER_WIDTH, boxSizing: "border-box", border: 0, bgcolor: navBg },
        }}
      >
        {navList}
      </Drawer>

      {/* Temporary drawer on mobile */}
      <Drawer
        variant="temporary"
        open={mobileOpen}
        onClose={() => setMobileOpen(false)}
        ModalProps={{ keepMounted: true }}
        sx={{
          display: { xs: "block", md: "none" },
          "& .MuiDrawer-paper": { width: DRAWER_WIDTH, border: 0, bgcolor: navBg },
        }}
      >
        {navList}
      </Drawer>

      <Box component="main" sx={{ flexGrow: 1, minWidth: 0, width: { md: `calc(100% - ${DRAWER_WIDTH}px)` } }}>
        <Toolbar sx={{ minHeight: { xs: layout.appbar, sm: layout.appbar } }} />
        <Box sx={{ px: { xs: 2, sm: 4 }, py: { xs: 3, sm: 5 }, maxWidth: layout.content, mx: "auto" }}>
          <Typography variant="h4" component="h1" sx={{ fontSize: { xs: "1.75rem", sm: "2.125rem" } }}>
            {title}
          </Typography>
          {description ? (
            <Typography color="text.secondary" sx={{ mt: 1 }}>
              {description}
            </Typography>
          ) : null}
          <Box sx={{ mt: { xs: 3, sm: 4 } }}>{children}</Box>
        </Box>
      </Box>
    </Box>
  );
}
