import { describe, expect, it } from "vitest";

import * as gamification from "../index";

describe("@bridgelyn/gamification barrel", () => {
  it("exposes the api + components", () => {
    expect(typeof gamification.gamificationApi.leaderboard).toBe("function");
    expect(typeof gamification.gamificationApi.me).toBe("function");
    expect(typeof gamification.XPTile).toBe("function");
    expect(typeof gamification.LeaderboardPage).toBe("function");
    expect(gamification.XP_REASON_LABELS["session.attended"]).toBeDefined();
  });
});
