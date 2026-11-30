import { describe, expect, it } from "vitest";

import * as notifications from "../index";

describe("@bridgelyn/notifications barrel", () => {
  it("exposes the api + components", () => {
    expect(typeof notifications.notificationsApi.list).toBe("function");
    expect(typeof notifications.notificationsApi.unreadCount).toBe("function");
    expect(typeof notifications.NotificationBell).toBe("function");
    expect(typeof notifications.NotificationsPage).toBe("function");
  });
});
