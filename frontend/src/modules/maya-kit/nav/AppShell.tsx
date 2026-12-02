import { useState } from "react";
import { LogOut, Menu } from "lucide-react";
import { useTranslation } from "react-i18next";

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
import { BridgeArcs } from "../components/BridgeArcs";
import { ThemeToggle } from "../components/ThemeToggle";
import { LanguageSwitcher } from "../i18n/LanguageSwitcher";
import type { LanguageCode } from "../i18n/languages";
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
  /** Called after someone picks a language, e.g. to save it to their profile. */
  onLanguageChange?: (code: LanguageCode) => void;
  children?: React.ReactNode;
}

/**
 * Maya Kit AppShell (ADR-020, ADR-025) — a mist sidebar (permanent from `md`,
 * a drawer below it) with the active item as an action pill and a proof marker,
 * a canvas top bar, and content. Presentational only:
 * navigation is driven by `navItems` + `onNavigate` + `currentPath`, so it stays
 * router-free and lives in the maya-kit leaf. The authenticated DashboardShell
 * (in `auth`) wires user/logout.
 *
 * Labels, sections, the title and description go through `t()` (ADR-029):
 * keys are the English text, so untranslated strings stay English. The
 * language switcher sits in the top bar from `sm`, and at the foot of the
 * drawer on phones, where the top bar has no room for it.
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
  onLanguageChange,
  children,
}: AppShellProps) {
  const { t } = useTranslation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const theme = useTheme();
  const s = semantic[theme.palette.mode];
  const navBg = s.nav;
  const marker = theme.palette.mode === "light" ? brand.proof : brand.ink;
  // The active item is the longest nav path that matches, so /learn/paths/x
  // keeps "Learn" lit. Its section ("Grow", "Opportunities") is the eyebrow.
  const activePath = navItems
    .map((item) => item.path)
    .filter((path) => currentPath === path || currentPath.startsWith(`${path}/`))
    .sort((a, b) => b.length - a.length)[0];
  const section = navItems.find((item) => item.path === activePath)?.section;
  const lineColor = theme.palette.mode === "dark" ? brand.actionOnDark : brand.action;

  const navList = (
    <Box
      sx={{
        display: "flex",
        flexDirection: "column",
        height: "100%",
        bgcolor: navBg,
        color: s.text,
        borderRight: `1px solid ${s.divider}`,
      }}
    >
      <Box sx={{ height: layout.appbar, flexShrink: 0, display: "flex", alignItems: "center", px: 2.5 }}>
        <Brand align="left" component="div" />
      </Box>
      <List component="nav" aria-label={t("Main")} sx={{ px: 1.5, pt: 0.5, pb: 2, overflowY: "auto", flex: 1 }}>
        {navItems.map((item, index) => {
          const Icon = item.icon;
          const selected = item.path === activePath;
          // Render a section subheader when the section changes.
          const showSection = item.section && item.section !== navItems[index - 1]?.section;
          return (
            <Box key={item.path}>
              {showSection ? (
                <ListSubheader
                  disableSticky
                  sx={{
                    bgcolor: "transparent",
                    color: s.textMuted,
                    fontSize: 11,
                    fontWeight: 700,
                    letterSpacing: "0.1em",
                    textTransform: "uppercase",
                    lineHeight: "30px",
                    px: 1.5,
                    mt: index === 0 ? 0 : 1.25,
                  }}
                >
                  {t(item.section ?? "")}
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
                  borderRadius: `${radius.field}px`,
                  mb: 0.25,
                  minHeight: 44,
                  px: 1.5,
                  color: s.text,
                  "& .MuiListItemIcon-root": { color: s.textMuted, minWidth: 34 },
                  "&:hover": { bgcolor: alpha(s.text, 0.06) },
                  "&.Mui-selected, &.Mui-selected:hover": { bgcolor: s.primary, color: s.onPrimary },
                  "&.Mui-selected .MuiListItemIcon-root": { color: s.onPrimary },
                  "&.Mui-selected::after": {
                    content: '""',
                    width: 6,
                    height: 6,
                    borderRadius: "2px",
                    bgcolor: marker,
                    ml: 1,
                    flexShrink: 0,
                  },
                  "&.Mui-focusVisible": { outline: `2px solid ${s.focus}`, outlineOffset: -2 },
                  "&.Mui-disabled": { opacity: 0.5 },
                }}
              >
                <ListItemIcon>
                  <Icon size={18} />
                </ListItemIcon>
                <ListItemText
                  primary={t(item.label)}
                  slotProps={{ primary: { sx: { fontSize: 14, fontWeight: selected ? 600 : 500 } } }}
                />
                {item.soon ? (
                  <Chip
                    label={t("Soon")}
                    size="small"
                    variant="outlined"
                    sx={{ color: s.textMuted, borderColor: s.border, height: 22 }}
                  />
                ) : null}
              </ListItemButton>
            </Box>
          );
        })}
      </List>
      <Box sx={{ display: { xs: "block", sm: "none" }, px: 1.5, py: 1.5, borderTop: `1px solid ${s.divider}` }}>
        <LanguageSwitcher display="row" onChange={onLanguageChange} />
      </Box>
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
          bgcolor: alpha(s.background, 0.92),
          backdropFilter: "saturate(1.2) blur(8px)",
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
            aria-label={t("Open navigation")}
          >
            <Menu size={22} />
          </IconButton>
          <Typography variant="h6" sx={{ flexGrow: 1, fontSize: { xs: "1rem", sm: "1.0625rem" } }} noWrap>
            {t(title)}
          </Typography>
          {actions}
          <LanguageSwitcher
            display="icon"
            onChange={onLanguageChange}
            sx={{ display: { xs: "none", sm: "inline-flex", lg: "none" } }}
          />
          <LanguageSwitcher
            display="label"
            onChange={onLanguageChange}
            sx={{ display: { xs: "none", lg: "inline-flex" } }}
          />
          <ThemeToggle />
          {userLabel ? (
            <Typography variant="body2" color="text.secondary" sx={{ display: { xs: "none", md: "block" } }} noWrap>
              {userLabel}
            </Typography>
          ) : null}
          {onSignOut ? (
            <Tooltip title={t("Sign out")}>
              <IconButton onClick={onSignOut} aria-label={t("Sign out")} sx={{ width: 44, height: 44 }}>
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

      <Box
        component="main"
        sx={{
          position: "relative",
          flexGrow: 1,
          minWidth: 0,
          width: { md: `calc(100% - ${DRAWER_WIDTH}px)` },
          overflowX: "clip",
        }}
      >
        {/* Background lines: a dot grid that fades out under the header, and a
            wide arc at the foot of the page. Decorative, behind everything. */}
        <Box
          aria-hidden
          sx={{
            position: "absolute",
            inset: 0,
            zIndex: 0,
            pointerEvents: "none",
            backgroundImage: `radial-gradient(${alpha(lineColor, 0.22)} 1.1px, transparent 1.5px)`,
            backgroundSize: "22px 22px",
            maskImage: "linear-gradient(to bottom, black 0, black 300px, transparent 720px)",
            WebkitMaskImage: "linear-gradient(to bottom, black 0, black 300px, transparent 720px)",
          }}
        />
        <BridgeArcs size={560} color={lineColor} opacity={0.1} sx={{ left: -180, bottom: 0, zIndex: 0 }} />
        <Toolbar sx={{ minHeight: { xs: layout.appbar, sm: layout.appbar } }} />
        <Box sx={{ position: "relative", zIndex: 1, px: { xs: 2, sm: 4 }, py: { xs: 3, sm: 5 }, maxWidth: layout.content, mx: "auto" }}>
          <Box sx={{ position: "relative" }}>
            <BridgeArcs
              size={360}
              color={lineColor}
              opacity={0.16}
              sx={{ right: { xs: -190, sm: -30 }, top: { xs: -34, sm: -50 } }}
            />
            {section ? (
              <Typography
                component="p"
                sx={{
                  position: "relative",
                  mb: 1,
                  fontSize: 12,
                  fontWeight: 700,
                  letterSpacing: "0.16em",
                  textTransform: "uppercase",
                  color: "primary.main",
                }}
              >
                {t(section)}
              </Typography>
            ) : null}
            <Typography
              variant="h4"
              component="h1"
              sx={{ position: "relative", fontSize: { xs: "1.75rem", sm: "2.25rem" }, fontWeight: 800, letterSpacing: "-0.03em" }}
            >
              {t(title)}
            </Typography>
            {description ? (
              <Typography color="text.secondary" sx={{ position: "relative", mt: 1, maxWidth: 680 }}>
                {t(description)}
              </Typography>
            ) : null}
          </Box>
          <Box sx={{ position: "relative", mt: { xs: 3, sm: 4 } }}>{children}</Box>
        </Box>
      </Box>
    </Box>
  );
}
