import { Suspense, lazy, useEffect } from "react";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";

import {
  LinkedInCallbackPage,
  LoginPage,
  PortalChooserPage,
  ProtectedRoute,
  VerifyEmailPage,
  bootstrapAuthThunk,
  useAppDispatch,
} from "@bridgelyn/auth";
import { ErrorBoundary, Spinner } from "@bridgelyn/maya-kit";

import { ScrollToHash } from "./ScrollToHash";

// Route-based code splitting (ADR-020, Phase 7): each persona/marketing module
// barrel becomes its own chunk, loaded on demand, so the marketing entry no
// longer ships the whole authenticated app. The auth module stays eager — it's
// statically imported by main.tsx (store + ThemeProvider) and on the entry path.
// Modules with their own translations (ADR-029) wait for the chosen language's
// file before their first paint, so nobody sees English flash first.
const MarketingHomePage = lazy(() =>
  import("@bridgelyn/marketing").then(async (m) => {
    await m.marketingTranslations;
    return { default: m.MarketingHomePage };
  }),
);
const ProductPage = lazy(() =>
  import("@bridgelyn/marketing").then((m) => ({ default: m.ProductPage })),
);
const PrivacyPage = lazy(() =>
  import("@bridgelyn/marketing").then((m) => ({ default: m.PrivacyPage })),
);
const TermsPage = lazy(() =>
  import("@bridgelyn/marketing").then((m) => ({ default: m.TermsPage })),
);
const StudentDashboard = lazy(() =>
  import("@bridgelyn/student").then((m) => ({ default: m.StudentDashboard })),
);
const StudentRegisterPage = lazy(() =>
  import("@bridgelyn/student").then((m) => ({ default: m.StudentRegisterPage })),
);
const JoPage = lazy(() => import("@bridgelyn/student").then((m) => ({ default: m.JoPage })));
const ATSPage = lazy(() => import("@bridgelyn/student").then((m) => ({ default: m.ATSPage })));
const MentorshipPage = lazy(() =>
  import("@bridgelyn/student").then((m) => ({ default: m.MentorshipPage })),
);
const MentorApplyPage = lazy(() =>
  import("@bridgelyn/mentor").then((m) => ({ default: m.MentorApplyPage })),
);
const MentorDashboard = lazy(() =>
  import("@bridgelyn/mentor").then((m) => ({ default: m.MentorDashboard })),
);
const MentorPendingPage = lazy(() =>
  import("@bridgelyn/mentor").then((m) => ({ default: m.MentorPendingPage })),
);
const MentorSessionsPage = lazy(() =>
  import("@bridgelyn/mentor").then((m) => ({ default: m.MentorSessionsPage })),
);
const RecruiterDashboard = lazy(() =>
  import("@bridgelyn/recruiter").then((m) => ({ default: m.RecruiterDashboard })),
);
const RecruiterRegisterPage = lazy(() =>
  import("@bridgelyn/recruiter").then((m) => ({ default: m.RecruiterRegisterPage })),
);
const AdminDashboard = lazy(() =>
  import("@bridgelyn/admin").then((m) => ({ default: m.AdminDashboard })),
);
const LeaderboardPage = lazy(() =>
  import("@bridgelyn/gamification").then((m) => ({ default: m.LeaderboardPage })),
);
const NotificationsPage = lazy(() =>
  import("@bridgelyn/notifications").then((m) => ({ default: m.NotificationsPage })),
);
const FeedPageView = lazy(() =>
  import("@bridgelyn/feed").then((m) => ({ default: m.FeedPageView })),
);
const ShowcasePage = lazy(() =>
  import("@bridgelyn/showcase").then((m) => ({ default: m.ShowcasePage })),
);
const JobsBoardPage = lazy(() =>
  import("@bridgelyn/jobs").then((m) => ({ default: m.JobsBoardPage })),
);
const MyApplicationsPage = lazy(() =>
  import("@bridgelyn/jobs").then((m) => ({ default: m.MyApplicationsPage })),
);
const RecruiterJobsPage = lazy(() =>
  import("@bridgelyn/jobs").then((m) => ({ default: m.RecruiterJobsPage })),
);
const VerificationPage = lazy(() =>
  import("@bridgelyn/verification").then((m) => ({ default: m.VerificationPage })),
);
const AdminVerificationPage = lazy(() =>
  import("@bridgelyn/verification").then((m) => ({ default: m.AdminVerificationPage })),
);
const InitiativesPage = lazy(() =>
  import("@bridgelyn/initiatives").then((m) => ({ default: m.InitiativesPage })),
);
const TalentSearchPage = lazy(() =>
  import("@bridgelyn/discovery").then((m) => ({ default: m.TalentSearchPage })),
);
const AssessmentPage = lazy(() =>
  import("@bridgelyn/assessments").then((m) => ({ default: m.AssessmentPage })),
);
const NewsroomPage = lazy(() =>
  import("@bridgelyn/newsroom").then((m) => ({ default: m.NewsroomPage })),
);
const EventsPage = lazy(() =>
  import("@bridgelyn/conferences").then((m) => ({ default: m.EventsPage })),
);
const SupportPage = lazy(() =>
  import("@bridgelyn/support").then((m) => ({ default: m.SupportPage })),
);
const AdminSupportPage = lazy(() =>
  import("@bridgelyn/support").then((m) => ({ default: m.AdminSupportPage })),
);
const CommunityLinksPage = lazy(() =>
  import("@bridgelyn/community").then((m) => ({ default: m.CommunityLinksPage })),
);
const LearnPage = lazy(() =>
  import("@bridgelyn/learn").then(async (m) => {
    await m.learnTranslations;
    return { default: m.LearnPage };
  }),
);
const PathPage = lazy(() =>
  import("@bridgelyn/learn").then(async (m) => {
    await m.learnTranslations;
    return { default: m.PathPage };
  }),
);
const ConceptPage = lazy(() =>
  import("@bridgelyn/learn").then(async (m) => {
    await m.learnTranslations;
    return { default: m.ConceptPage };
  }),
);
const ReviewPage = lazy(() =>
  import("@bridgelyn/learn").then(async (m) => {
    await m.learnTranslations;
    return { default: m.ReviewPage };
  }),
);
const ProjectReviewsPage = lazy(() =>
  import("@bridgelyn/learn").then(async (m) => {
    await m.learnTranslations;
    return { default: m.ProjectReviewsPage };
  }),
);
const LabPage = lazy(() =>
  import("@bridgelyn/learn").then(async (m) => {
    await m.learnTranslations;
    return { default: m.LabPage };
  }),
);
const CertificatePage = lazy(() =>
  import("@bridgelyn/learn").then(async (m) => {
    await m.learnTranslations;
    return { default: m.CertificatePage };
  }),
);
const ResearchPage = lazy(() =>
  import("@bridgelyn/research").then(async (m) => {
    await m.researchTranslations;
    return { default: m.ResearchPage };
  }),
);

export function App() {
  const dispatch = useAppDispatch();

  useEffect(() => {
    void dispatch(bootstrapAuthThunk());
  }, [dispatch]);

  return (
    <BrowserRouter>
      <ScrollToHash />
      <ErrorBoundary>
        <Suspense fallback={<Spinner />}>
          <Routes>
            <Route path="/" element={<MarketingHomePage />} />
            <Route path="/product" element={<ProductPage />} />
            <Route path="/privacy" element={<PrivacyPage />} />
            <Route path="/terms" element={<TermsPage />} />
            <Route path="/login" element={<PortalChooserPage />} />
            <Route path="/login/student" element={<LoginPage portal="student" />} />
            <Route path="/login/mentor" element={<LoginPage portal="mentor" />} />
            <Route path="/login/recruiter" element={<LoginPage portal="recruiter" />} />
            <Route path="/admin/login" element={<LoginPage portal="admin" />} />
            <Route path="/register/student" element={<StudentRegisterPage />} />
            <Route path="/register/recruiter" element={<RecruiterRegisterPage />} />
            <Route path="/apply/mentor" element={<MentorApplyPage />} />
            <Route path="/verify-email" element={<VerifyEmailPage />} />
            <Route path="/auth/linkedin/callback" element={<LinkedInCallbackPage />} />

            <Route
              path="/student/dashboard"
              element={
                <ProtectedRoute allow={["student"]}>
                  <StudentDashboard />
                </ProtectedRoute>
              }
            />
            <Route
              path="/student/jo"
              element={
                <ProtectedRoute allow={["student"]}>
                  <JoPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/student/ats"
              element={
                <ProtectedRoute allow={["student"]}>
                  <ATSPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/student/mentors"
              element={
                <ProtectedRoute allow={["student"]}>
                  <MentorshipPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/student/showcase"
              element={
                <ProtectedRoute allow={["student"]}>
                  <ShowcasePage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/mentor/dashboard"
              element={
                <ProtectedRoute allow={["mentor"]}>
                  <MentorDashboard />
                </ProtectedRoute>
              }
            />
            <Route
              path="/mentor/pending"
              element={
                <ProtectedRoute allow={["mentor"]}>
                  <MentorPendingPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/mentor/sessions"
              element={
                <ProtectedRoute allow={["mentor"]}>
                  <MentorSessionsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/recruiter/dashboard"
              element={
                <ProtectedRoute allow={["recruiter"]}>
                  <RecruiterDashboard />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/dashboard"
              element={
                <ProtectedRoute allow={["super_admin"]}>
                  <AdminDashboard />
                </ProtectedRoute>
              }
            />

            <Route
              path="/leaderboard"
              element={
                <ProtectedRoute allow={["student", "mentor", "recruiter", "super_admin"]}>
                  <LeaderboardPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/notifications"
              element={
                <ProtectedRoute allow={["student", "mentor", "recruiter", "super_admin"]}>
                  <NotificationsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/feed"
              element={
                <ProtectedRoute allow={["student", "mentor", "recruiter", "super_admin"]}>
                  <FeedPageView />
                </ProtectedRoute>
              }
            />
            <Route
              path="/jobs"
              element={
                <ProtectedRoute allow={["student", "mentor", "recruiter", "super_admin"]}>
                  <JobsBoardPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/student/applications"
              element={
                <ProtectedRoute allow={["student"]}>
                  <MyApplicationsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/recruiter/jobs"
              element={
                <ProtectedRoute allow={["recruiter"]}>
                  <RecruiterJobsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/verification"
              element={
                <ProtectedRoute allow={["student", "mentor", "recruiter", "super_admin"]}>
                  <VerificationPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/verification"
              element={
                <ProtectedRoute allow={["super_admin"]}>
                  <AdminVerificationPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/initiatives"
              element={
                <ProtectedRoute allow={["student", "mentor", "recruiter", "super_admin"]}>
                  <InitiativesPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/recruiter/talent"
              element={
                <ProtectedRoute allow={["recruiter"]}>
                  <TalentSearchPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/mentor/students"
              element={
                <ProtectedRoute allow={["mentor"]}>
                  <TalentSearchPage audience="mentor" />
                </ProtectedRoute>
              }
            />
            <Route
              path="/assessments"
              element={
                <ProtectedRoute allow={["student", "mentor", "recruiter", "super_admin"]}>
                  <AssessmentPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/newsroom"
              element={
                <ProtectedRoute allow={["student", "mentor", "recruiter", "super_admin"]}>
                  <NewsroomPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/events"
              element={
                <ProtectedRoute allow={["student", "mentor", "recruiter", "super_admin"]}>
                  <EventsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/support"
              element={
                <ProtectedRoute allow={["student", "mentor", "recruiter", "super_admin"]}>
                  <SupportPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/community"
              element={
                <ProtectedRoute allow={["student", "mentor", "recruiter", "super_admin"]}>
                  <CommunityLinksPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/learn"
              element={
                <ProtectedRoute allow={["student", "mentor", "super_admin"]}>
                  <LearnPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/learn/review"
              element={
                <ProtectedRoute allow={["student", "mentor", "super_admin"]}>
                  <ReviewPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/learn/lab"
              element={
                <ProtectedRoute allow={["student", "mentor", "super_admin"]}>
                  <LabPage />
                </ProtectedRoute>
              }
            />
            <Route path="/certificates/:code" element={<CertificatePage />} />
            <Route
              path="/learn/paths/:slug"
              element={
                <ProtectedRoute allow={["student", "mentor", "super_admin"]}>
                  <PathPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/learn/lessons/:slug"
              element={
                <ProtectedRoute allow={["student", "mentor", "super_admin"]}>
                  <ConceptPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/mentor/reviews"
              element={
                <ProtectedRoute allow={["mentor", "super_admin"]}>
                  <ProjectReviewsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/research"
              element={
                <ProtectedRoute allow={["student", "mentor", "super_admin"]}>
                  <ResearchPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/support"
              element={
                <ProtectedRoute allow={["super_admin"]}>
                  <AdminSupportPage />
                </ProtectedRoute>
              }
            />

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Suspense>
      </ErrorBoundary>
    </BrowserRouter>
  );
}
