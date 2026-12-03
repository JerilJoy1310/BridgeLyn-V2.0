import type { LearnHome, Lesson, PathDetail, PathSummary, ProjectReview } from "../api/learn";

export const BACKEND: PathSummary = {
  slug: "backend-engineer",
  title: "Backend Engineer",
  summary: "APIs, databases and the habits that keep services healthy.",
  track: "Backend Engineer",
  level: "beginner",
  audience: "student",
  art: "backend",
  skills: ["Python", "SQL", "REST APIs"],
  hours: 18,
  videos: 2,
  enrolled: false,
  progress: null,
};

export const HOME: LearnHome = {
  stats: {
    streak_days: 3,
    minutes_this_week: 95,
    days_this_week: 4,
    concepts_mastered: 5,
    concepts_this_week: 2,
    reviews_due: 4,
    accuracy_30d: 82,
    week: Array.from({ length: 7 }, (_, i) => ({ day: `2026-11-2${6 + (i % 4)}`, minutes: i * 5 })),
  },
  next_up: [
    {
      concept: { slug: "http-basics", title: "How the web talks: HTTP", minutes: 12, skills: ["REST APIs"], path: "backend-engineer", path_title: "Backend Engineer" },
      completed: 1,
      total: 9,
    },
  ],
  recommended: [
    { ...BACKEND, reasons: [{ code: "goal", text: "Matches your goal: Backend Engineer", value: "Backend Engineer" }] },
  ],
  enrolled: [],
  certificates: [],
  readiness: {
    role: "Backend Engineer",
    readiness: 61,
    paths: ["backend-engineer"],
    skills: [
      { skill: "Python", tier: "verified", label: "Verified", weight: 100, source: "verification" },
      { skill: "SQL", tier: "self", label: "Self-declared", weight: 40, source: "profile" },
    ],
    next_concepts: [{ slug: "sql-joins", title: "Joins without fear", minutes: 15, skills: ["SQL"], path: "backend-engineer", path_title: "Backend Engineer" }],
  },
};

export const LESSON: Lesson = {
  slug: "http-basics",
  title: "How the web talks: HTTP",
  summary: "Every page load is a request and a response.",
  key_points: ["A request has a method and a path.", "Status codes say what happened."],
  resources: [
    { title: "HTTP overview", url: "https://developer.mozilla.org/en-US/docs/Web/HTTP/Overview", provider: "MDN Web Docs", licence: "CC BY-SA 2.5", kind: "docs", minutes: 15 },
    { title: "Practise with Jo", url: "/student/jo", provider: "Bridgelyn", licence: "", kind: "bridgelyn", minutes: 10 },
  ],
  skills: ["REST APIs"],
  minutes: 12,
  path: { slug: "backend-engineer", title: "Backend Engineer" },
  module: { order: 1, title: "The web, end to end" },
  position: { index: 1, total: 9 },
  previous: null,
  next: { slug: "rest-design", title: "Designing a REST API" },
  questions: [
    { id: "q1", level: "recall", prompt: "What does 404 mean?", options: ["Not found", "Server error", "Created"] },
    { id: "q2", level: "understand", prompt: "Why is GET safe?", options: ["It changes data", "It only reads"] },
    { id: "q3", level: "apply", prompt: "Which method creates?", options: ["GET", "POST"] },
  ],
  progress: { mastery: 0, attempts: 0, completed: false },
  challenge: { slug: "design-a-jobs-api", title: "Design a jobs API" },
  jo_live: false,
};

export const PATH: PathDetail = {
  ...BACKEND,
  certificate: null,
  enrolled: true,
  progress: { completed: 1, total: 9, percent: 11, mastery: 40 },
  modules: [
    {
      order: 1,
      title: "The web, end to end",
      summary: "Requests, responses and APIs.",
      concepts: [{ slug: "http-basics", title: "How the web talks: HTTP", minutes: 12, skills: ["REST APIs"], mastery: 80, status: "completed" }],
      challenge: {
        slug: "design-a-jobs-api",
        title: "Design a jobs API",
        brief: "Design and build a small jobs API.",
        checklist: ["Five endpoints", "Tests for each"],
        minutes: 180,
        skills: ["REST APIs"],
        submitted: true,
        review: { status: "changes", feedback: "Add tests for the job filters.", reviewed_at: "2026-12-01T10:00:00Z", url: "https://github.com/me/jobs" },
      },
    },
  ],
  careers: {
    skills_required: ["Python or Java", "SQL and PostgreSQL"],
    fresher_roles: ["Junior backend developer"],
    experienced_roles: ["Senior backend engineer"],
    salary: {
      role: "Software developer",
      bands: [
        { level: "fresher", low: 4, high: 6, years: "", note: "" },
        { level: "senior", low: 20, high: null, years: "", note: "" },
      ],
      trend: "steady",
      trend_note: "Pay in standard IT services roles has been flat.",
      sources: [{ title: "IT salary overview in India 2026", url: "https://example.com/salary" }],
      checked: "2026-12",
    },
  },
  video_lessons: [
    { id: "vzGllw18DkA", title: "Harvard CS50's Web Programming with Python and JavaScript", channel: "freeCodeCamp.org" },
    { id: "F5mRW0jo-U4", title: "Python Django Web Framework - Full Course for Beginners", channel: "freeCodeCamp.org" },
  ],
  labs: [
    { title: "Play with Docker", url: "https://labs.play-with-docker.com/", provider: "Docker", kind: "browser", note: "Free Docker playgrounds." },
    { title: "Mock interview with Jo", url: "/student/jo", provider: "Bridgelyn", kind: "bridgelyn", note: "Practise answers." },
  ],
};

export const REVIEW: ProjectReview = {
  id: "5b0c9a50-0000-4000-8000-000000000001",
  student: "Asha Nair",
  submitted_at: "2026-12-01T09:00:00Z",
  url: "https://github.com/asha/jobs-api",
  notes: "Please check the tests.",
  challenge: { slug: "design-a-jobs-api", title: "Design a jobs API", brief: "Design and build a small jobs API.", checklist: ["Five endpoints"], skills: ["REST APIs"] },
  path: { slug: "backend-engineer", title: "Backend Engineer" },
};
