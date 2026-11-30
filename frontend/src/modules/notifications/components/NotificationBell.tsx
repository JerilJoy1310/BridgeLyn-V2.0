import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Bell } from "lucide-react";

import { Badge, IconButton, Tooltip } from "@bridgelyn/maya-kit";

import { notificationsApi } from "../api/notifications";
import { useRealtime } from "../hooks/useRealtime";

const POLL_MS = 30_000;

/**
 * Bell with an unread-count badge. Refreshes instantly on realtime push (ADR-021)
 * and polls every 30s as a fallback when the socket is unavailable.
 */
export function NotificationBell() {
  const [count, setCount] = useState(0);

  const refresh = useCallback(() => {
    notificationsApi
      .unreadCount()
      .then(setCount)
      .catch(() => undefined);
  }, []);

  useEffect(() => {
    refresh();
    const id = setInterval(refresh, POLL_MS);
    return () => clearInterval(id);
  }, [refresh]);

  useRealtime(refresh);

  return (
    <Tooltip title="Notifications">
      <IconButton
        component={Link}
        to="/notifications"
        color="inherit"
        aria-label={count > 0 ? `Notifications, ${count} unread` : "Notifications"}
        sx={{ width: 44, height: 44 }}
      >
        <Badge badgeContent={count} color="error" max={99}>
          <Bell size={20} />
        </Badge>
      </IconButton>
    </Tooltip>
  );
}
