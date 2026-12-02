import js from "@eslint/js";
import globals from "globals";
import boundaries from "eslint-plugin-boundaries";
import reactHooks from "eslint-plugin-react-hooks";
import reactRefresh from "eslint-plugin-react-refresh";
import tseslint from "typescript-eslint";
import { defineConfig, globalIgnores } from "eslint/config";

/**
 * Federation-ready module boundaries.
 *
 * Each src/modules/<name>/ is an "element" the lint plugin treats as a future
 * federated package. Dependency rules below mirror what a real
 * @bridgelyn/<name> package would be allowed to import.
 *
 * Today these are runtime-validated by Vite path aliases; tomorrow (when
 * federated) they become real npm packages. Either way, these rules ensure
 * the dependency direction is acyclic and matches the federation diagram.
 */
const ELEMENTS = {
  app: { pattern: "src/app/**" },
  // foundation
  "shared-types":   { pattern: "src/shared/types/**" },
  "maya-kit":  { pattern: "src/modules/maya-kit/**" },
  // shared services
  auth:             { pattern: "src/modules/auth/**" },
  // feature modules
  "jo-ai":          { pattern: "src/modules/jo-ai/**" },
  ats:              { pattern: "src/modules/ats/**" },
  mentorship:       { pattern: "src/modules/mentorship/**" },
  gamification:     { pattern: "src/modules/gamification/**" },
  notifications:    { pattern: "src/modules/notifications/**" },
  feed:             { pattern: "src/modules/feed/**" },
  showcase:         { pattern: "src/modules/showcase/**" },
  jobs:             { pattern: "src/modules/jobs/**" },
  verification:     { pattern: "src/modules/verification/**" },
  initiatives:      { pattern: "src/modules/initiatives/**" },
  discovery:        { pattern: "src/modules/discovery/**" },
  assessments:      { pattern: "src/modules/assessments/**" },
  newsroom:         { pattern: "src/modules/newsroom/**" },
  conferences:      { pattern: "src/modules/conferences/**" },
  support:          { pattern: "src/modules/support/**" },
  community:        { pattern: "src/modules/community/**" },
  learn:            { pattern: "src/modules/learn/**" },
  research:         { pattern: "src/modules/research/**" },
  // persona apps
  marketing:        { pattern: "src/modules/marketing/**" },
  student:          { pattern: "src/modules/student/**" },
  mentor:           { pattern: "src/modules/mentor/**" },
  recruiter:        { pattern: "src/modules/recruiter/**" },
  admin:            { pattern: "src/modules/admin/**" },
};

const RULES = [
  // shared-types is a leaf — it imports nothing app-domain
  { from: "shared-types", allow: [] },
  // maya-kit is also a leaf
  { from: "maya-kit", allow: ["shared-types"] },
  // auth depends on the foundation only
  { from: "auth", allow: ["shared-types", "maya-kit"] },
  // feature modules can use foundation + auth
  { from: "jo-ai", allow: ["shared-types", "maya-kit", "auth"] },
  { from: "ats",   allow: ["shared-types", "maya-kit", "auth"] },
  { from: "mentorship", allow: ["shared-types", "maya-kit", "auth"] },
  { from: "gamification", allow: ["shared-types", "maya-kit", "auth"] },
  { from: "notifications", allow: ["shared-types", "maya-kit", "auth"] },
  { from: "feed", allow: ["shared-types", "maya-kit", "auth"] },
  { from: "showcase", allow: ["shared-types", "maya-kit", "auth"] },
  { from: "jobs", allow: ["shared-types", "maya-kit", "auth"] },
  { from: "verification", allow: ["shared-types", "maya-kit", "auth"] },
  { from: "initiatives", allow: ["shared-types", "maya-kit", "auth"] },
  { from: "discovery", allow: ["shared-types", "maya-kit", "auth"] },
  { from: "assessments", allow: ["shared-types", "maya-kit", "auth"] },
  { from: "newsroom", allow: ["shared-types", "maya-kit", "auth"] },
  { from: "conferences", allow: ["shared-types", "maya-kit", "auth"] },
  { from: "support", allow: ["shared-types", "maya-kit", "auth"] },
  { from: "community", allow: ["shared-types", "maya-kit", "auth"] },
  { from: "learn", allow: ["shared-types", "maya-kit", "auth"] },
  { from: "research", allow: ["shared-types", "maya-kit", "auth"] },
  // persona apps consume foundation + auth + feature modules
  // but NEVER each other (persona isolation)
  {
    from: "marketing",
    allow: ["shared-types", "maya-kit", "auth"],
  },
  {
    from: "student",
    allow: [
      "shared-types", "maya-kit", "auth",
      "jo-ai", "ats", "mentorship", "gamification", "notifications", "feed", "showcase", "jobs",
      "verification", "initiatives", "discovery", "assessments", "newsroom", "conferences",
      "support", "community", "learn", "research",
    ],
  },
  {
    from: "mentor",
    allow: [
      "shared-types", "maya-kit", "auth",
      "mentorship", "gamification", "notifications", "feed", "learn", "research",
    ],
  },
  {
    from: "recruiter",
    allow: ["shared-types", "maya-kit", "auth", "notifications", "jobs", "discovery"],
  },
  {
    from: "admin",
    allow: ["shared-types", "maya-kit", "auth", "notifications", "verification", "support", "community"],
  },
  // app shell can import everything (it composes the routes)
  {
    from: "app",
    allow: Object.keys(ELEMENTS).filter((k) => k !== "app"),
  },
];

export default defineConfig([
  globalIgnores(["dist"]),
  {
    files: ["**/*.{ts,tsx}"],
    extends: [
      js.configs.recommended,
      tseslint.configs.recommended,
      reactHooks.configs.flat.recommended,
      reactRefresh.configs.vite,
    ],
    languageOptions: {
      globals: globals.browser,
    },
    plugins: {
      boundaries,
    },
    settings: {
      "boundaries/elements": Object.entries(ELEMENTS).map(([type, { pattern }]) => ({
        type,
        pattern,
      })),
      "boundaries/include": ["src/**/*.{ts,tsx}"],
    },
    rules: {
      "boundaries/element-types": ["error", { default: "disallow", rules: RULES }],
      "boundaries/no-private": ["error", { allowUncles: false }],
    },
  },
]);
