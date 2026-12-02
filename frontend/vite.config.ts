import { fileURLToPath, URL } from "node:url";

import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

/**
 * Path aliases mirror the future @bridgelyn/* package names so the migration
 * to a real monorepo + Module Federation is a config-only change (no source
 * edits required). Keep this list in sync with tsconfig.app.json `paths`.
 */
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
  // Dev server: allow tunnel hosts (ngrok/cloudflared) and proxy the API + ws to
  // the local backend so a single tunnel to :5173 serves the whole app. Set
  // VITE_API_BASE_URL=/api (and VITE_REALTIME_URL=/ws) when tunneling.
  server: {
    allowedHosts: true,
    proxy: {
      "/api": { target: "http://localhost:8000", changeOrigin: true },
      "/healthz": { target: "http://localhost:8000", changeOrigin: true },
      "/ws": { target: "http://localhost:8200", ws: true, changeOrigin: true },
    },
  },
  resolve: {
    alias: Object.fromEntries(
      Object.entries(aliases).map(([name, path]) => [
        name,
        fileURLToPath(new URL(path, import.meta.url)),
      ]),
    ),
  },
  build: {
    rollupOptions: {
      output: {
        // Split heavy, rarely-changing vendor code into long-lived cacheable
        // chunks so app deploys don't bust the MUI/React caches (ADR-020, Phase 7).
        // Pull only the always-needed core (React, MUI) into long-lived cacheable
        // chunks. Everything else (framer-motion, zod, RHF, axios…) is left for
        // rolldown to co-locate with the route chunk that uses it — so
        // marketing-only deps don't load on the authenticated entry path.
        manualChunks(id: string) {
          if (!id.includes("node_modules")) return undefined;
          if (id.includes("@mui") || id.includes("@emotion")) return "vendor-mui";
          if (
            id.includes("/react/") ||
            id.includes("/react-dom/") ||
            id.includes("/react-router") ||
            id.includes("/scheduler/") ||
            id.includes("redux") ||
            id.includes("reselect")
          ) {
            return "vendor-react";
          }
          return undefined;
        },
      },
    },
  },
});
