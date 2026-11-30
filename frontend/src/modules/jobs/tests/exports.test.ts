import { describe, expect, it } from "vitest";

import * as jobs from "../index";

describe("@bridgelyn/jobs barrel", () => {
  it("exposes the api + pages", () => {
    expect(typeof jobs.jobsApi.browse).toBe("function");
    expect(typeof jobs.jobsApi.apply).toBe("function");
    expect(typeof jobs.jobsApi.setStatus).toBe("function");
    expect(typeof jobs.JobsBoardPage).toBe("function");
    expect(typeof jobs.MyApplicationsPage).toBe("function");
    expect(typeof jobs.RecruiterJobsPage).toBe("function");
    expect(jobs.APPLICATION_STATUS_COLOR.applied).toBeDefined();
  });
});
