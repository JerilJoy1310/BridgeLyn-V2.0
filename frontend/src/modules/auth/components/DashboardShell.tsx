import { useLocation, useNavigate } from "react-router-dom";

import { AppShell, navItemsFor } from "@bridgelyn/maya-kit";

import { useProfileLanguage } from "../hooks/useProfileLanguage";
import { logoutThunk } from "../store/authSlice";
import { useAppDispatch, useAppSelector } from "../store/hooks";

interface DashboardShellProps {
  title: string;
  description: string;
  /** Extra top-bar controls, e.g. the notification bell. */
  actions?: React.ReactNode;
  children?: React.ReactNode;
}

/**
 * Authenticated app chrome. Composes maya-kit's presentational AppShell
 * (top nav + left nav) and wires in router navigation, the current user, the
 * persona's nav items, and sign-out. Lives in `auth` (not maya-kit) because it
 * reads the auth store — per ADR-011. Picking a language here also saves it
 * to the profile, so Jo answers in it (ADR-029).
 */
export function DashboardShell({ title, description, actions, children }: DashboardShellProps) {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const user = useAppSelector((state) => state.auth.user);
  const saveLanguage = useProfileLanguage();

  return (
    <AppShell
      title={title}
      description={description}
      navItems={navItemsFor(user?.role)}
      currentPath={location.pathname}
      onNavigate={(path) => navigate(path)}
      userLabel={user ? `${user.email} · ${user.role}` : undefined}
      onSignOut={() => dispatch(logoutThunk())}
      actions={actions}
      onLanguageChange={(code) => void saveLanguage(code)}
    >
      {children}
    </AppShell>
  );
}
