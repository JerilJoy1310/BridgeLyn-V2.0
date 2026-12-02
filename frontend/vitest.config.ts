import { fileURLToPath, URL } from "node:url";

import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";

/** Mirrors vite.config aliases so tests resolve @bridgelyn/* the same way. */
const aliases: Record<string, string> = {
  "@bridgelyn/shared-types": "./src/shared/types",
  "@bridgelyn/maya-kit": "./src/modules/maya-kit",
  "@bridgelyn/auth": "./src/modules/auth",
  "@bridgelyn/jo-ai": "./src/modules/jo-ai",
  "@bridgelyn/ats": "./src/modules/ats",
  "@bridgelyn/mentorship": "./src/modules/mentorship",
  "@bridgelyn/gamification": "./src/modules/gamification",
  "@bridgelyn/notifications": "./src/modules/notifications",
  "@bridgelyn/feed": "./src/modules/feed",
  "@bridgelyn/showcase": "./src/modules/showcase",
  "@bridgelyn/jobs": "./src/modules/jobs",
  "@bridgelyn/verification": "./src/modules/verification",
  "@bridgelyn/initiatives": "./src/modules/initiatives",
  "@bridgelyn/discovery": "./src/modules/discovery",
  "@bridgelyn/assessments": "./src/modules/assessments",
  "@bridgelyn/newsroom": "./src/modules/newsroom",
  "@bridgelyn/conferences": "./src/modules/conferences",
  "@bridgelyn/support": "./src/modules/support",
  "@bridgelyn/community": "./src/modules/community",
  "@bridgelyn/learn": "./src/modules/learn",
  "@bridgelyn/research": "./src/modules/research",
  "@bridgelyn/marketing": "./src/modules/marketing",
  "@bridgelyn/student": "./src/modules/student",
  "@bridgelyn/mentor": "./src/modules/mentor",
  "@bridgelyn/recruiter": "./src/modules/recruiter",
  "@bridgelyn/admin": "./src/modules/admin",
};

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: Object.fromEntries(
      Object.entries(aliases).map(([name, path]) => [
        name,
        fileURLToPath(new URL(path, import.meta.url)),
      ]),
    ),
  },
  test: {
    environment: "jsdom",
    globals: true,
    setupFiles: ["./src/test-setup.ts"],
    include: ["src/**/*.test.{ts,tsx}"],
  },
});
