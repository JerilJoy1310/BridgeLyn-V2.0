import { useState } from "react";

import LogoutIcon from "@mui/icons-material/Logout";
import MenuIcon from "@mui/icons-material/Menu";
import AppBar from "@mui/material/AppBar";
import Box from "@mui/material/Box";
import Chip from "@mui/material/Chip";
import Drawer from "@mui/material/Drawer";
import IconButton from "@mui/material/IconButton";
import List from "@mui/material/List";
import ListSubheader from "@mui/material/ListSubheader";
import ListItemButton from "@mui/material/ListItemButton";
import ListItemIcon from "@mui/material/ListItemIcon";
import ListItemText from "@mui/material/ListItemText";
import Toolbar from "@mui/material/Toolbar";
import Tooltip from "@mui/material/Tooltip";
import Typography from "@mui/material/Typography";

import { Brand } from "../components/Brand";
import { ThemeToggle } from "../components/ThemeToggle";
import { type NavItem } from "./navConfig";

const DRAWER_WIDTH = 248;

interface AppShellProps {
  title: string;
  description?: string;
  navItems: NavItem[];
  currentPath: string;
  onNavigate: (path: string) => void;
  userLabel?: string;
  onSignOut?: () => void;
  children?: React.ReactNode;
}

/**
 * Maya Kit AppShell (ADR-020) — responsive top nav (AppBar) + left nav (Drawer)
 * + content. Presentational only: navigation is driven by `navItems` +
 * `onNavigate` + `currentPath`, so it stays router-free and lives in the
 * maya-kit leaf. The authenticated DashboardShell (in `auth`) wires user/logout.
 */
export function AppShell({
  title,
  description,
  navItems,
  currentPath,
  onNavigate,
  userLabel,
  onSignOut,
  children,
}: AppShellProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const navList = (
    <Box sx={{ px: 1.5, py: 2 }}>
      <Box sx={{ px: 1, pb: 2 }}>
        <Brand />
      </Box>
      <List>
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
                    color: "text.secondary",
                    fontSize: 11,
                    fontWeight: 700,
                    letterSpacing: "0.08em",
                    textTransform: "uppercase",
                    lineHeight: 2.4,
                    px: 1,
                  }}
                >
                  {item.section}
                </ListSubheader>
              ) : null}
              <ListItemButton
                selected={selected}
                disabled={item.soon}
                onClick={() => {
                  onNavigate(item.path);
                  setMobileOpen(false);
                }}
                sx={{ borderRadius: 2, mb: 0.25, minHeight: 42 }}
              >
                <ListItemIcon sx={{ minWidth: 36 }}>
                  <Icon size={19} />
                </ListItemIcon>
                <ListItemText primary={item.label} slotProps={{ primary: { sx: { fontSize: 14 } } }} />
                {item.soon ? <Chip label="soon" size="small" variant="outlined" /> : null}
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
        elevation={0}
        sx={{
          zIndex: (t) => t.zIndex.drawer + 1,
          borderBottom: "1px solid",
          borderColor: "divider",
          bgcolor: "background.paper",
        }}
      >
        <Toolbar sx={{ gap: 1 }}>
          <IconButton
            edge="start"
            onClick={() => setMobileOpen(true)}
            sx={{ display: { md: "none" } }}
            aria-label="Open navigation"
          >
            <MenuIcon />
          </IconButton>
          <Typography variant="h6" sx={{ flexGrow: 1, fontSize: { xs: "1rem", sm: "1.125rem" } }} noWrap>
            {title}
          </Typography>
          <ThemeToggle />
          {userLabel ? (
            <Typography variant="body2" color="text.secondary" sx={{ display: { xs: "none", md: "block" } }} noWrap>
              {userLabel}
            </Typography>
          ) : null}
          {onSignOut ? (
            <Tooltip title="Sign out">
              <IconButton onClick={onSignOut} aria-label="Sign out">
                <LogoutIcon />
              </IconButton>
            </Tooltip>
          ) : null}
        </Toolbar>
      </AppBar>

      {/* Permanent drawer on desktop */}
      <Drawer
        variant="permanent"
        sx={{
          display: { xs: "none", md: "block" },
          width: DRAWER_WIDTH,
          flexShrink: 0,
          "& .MuiDrawer-paper": { width: DRAWER_WIDTH, boxSizing: "border-box", borderColor: "divider" },
        }}
      >
        <Toolbar />
        {navList}
      </Drawer>

      {/* Temporary drawer on mobile */}
      <Drawer
        variant="temporary"
        open={mobileOpen}
        onClose={() => setMobileOpen(false)}
        ModalProps={{ keepMounted: true }}
        sx={{ display: { xs: "block", md: "none" }, "& .MuiDrawer-paper": { width: DRAWER_WIDTH } }}
      >
        {navList}
      </Drawer>

      <Box component="main" sx={{ flexGrow: 1, width: { md: `calc(100% - ${DRAWER_WIDTH}px)` } }}>
        <Toolbar />
        <Box sx={{ px: { xs: 2, sm: 4 }, py: { xs: 3, sm: 5 }, maxWidth: 1100, mx: "auto" }}>
          <Typography variant="h4" sx={{ fontWeight: 700 }}>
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
