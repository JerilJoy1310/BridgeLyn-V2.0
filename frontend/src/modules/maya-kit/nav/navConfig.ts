import {
  BadgeCheck,
  Bell,
  Brain,
  Briefcase,
  CalendarClock,
  CalendarDays,
  ClipboardCheck,
  ClipboardList,
  FileText,
  FolderGit2,
  GraduationCap,
  LayoutDashboard,
  LifeBuoy,
  Link2,
  type LucideIcon,
  MessagesSquare,
  Microscope,
  Newspaper,
  Rocket,
  Search,
  ShieldCheck,
  Sparkles,
  Trophy,
  Users,
} from "lucide-react";

/**
 * Navigation registry (ADR-020) — the single source of truth for the left-nav
 * (Drawer), per persona. Items are grouped into sections; the dashboard is the
 * landing surface (metrics + tasks) and every feature lives in the nav. Keep
 * routes in sync with the app router.
 */
export type PersonaRole = "student" | "mentor" | "recruiter" | "super_admin";

export interface NavItem {
  label: string;
  path: string;
  icon: LucideIcon;
  section?: string;
  soon?: boolean;
}

export const NAV_BY_ROLE: Record<PersonaRole, NavItem[]> = {
  student: [
    { section: "Overview", label: "Dashboard", path: "/student/dashboard", icon: LayoutDashboard },

    { section: "Grow", label: "Jo · AI", path: "/student/jo", icon: Brain },
    { section: "Grow", label: "Learn", path: "/learn", icon: GraduationCap },
    { section: "Grow", label: "ATS résumé", path: "/student/ats", icon: FileText },
    { section: "Grow", label: "Assessment", path: "/assessments", icon: Sparkles },
    { section: "Grow", label: "Research", path: "/research", icon: Microscope },

    { section: "Opportunities", label: "Jobs board", path: "/jobs", icon: Briefcase },
    { section: "Opportunities", label: "My applications", path: "/student/applications", icon: ClipboardList },
    { section: "Opportunities", label: "My showcase", path: "/student/showcase", icon: FolderGit2 },
    { section: "Opportunities", label: "Get verified", path: "/verification", icon: BadgeCheck },

    { section: "Connect", label: "Find a mentor", path: "/student/mentors", icon: Users },
    { section: "Connect", label: "Community feed", path: "/feed", icon: MessagesSquare },
    { section: "Connect", label: "Events", path: "/events", icon: CalendarDays },
    { section: "Connect", label: "Projects & initiatives", path: "/initiatives", icon: Rocket },

    { section: "More", label: "Leaderboard", path: "/leaderboard", icon: Trophy },
    { section: "More", label: "Newsroom", path: "/newsroom", icon: Newspaper },
    { section: "More", label: "Community links", path: "/community", icon: Link2 },
    { section: "More", label: "Notifications", path: "/notifications", icon: Bell },
    { section: "More", label: "Help & support", path: "/support", icon: LifeBuoy },
  ],
  mentor: [
    { section: "Overview", label: "Dashboard", path: "/mentor/dashboard", icon: LayoutDashboard },

    { section: "Mentoring", label: "My schedule", path: "/mentor/sessions", icon: CalendarClock },
    { section: "Mentoring", label: "Project reviews", path: "/mentor/reviews", icon: ClipboardCheck },
    { section: "Mentoring", label: "Find students", path: "/mentor/students", icon: Search },

    { section: "Grow", label: "Research", path: "/research", icon: Microscope },
    { section: "Grow", label: "Learn", path: "/learn", icon: GraduationCap },

    { section: "Connect", label: "Community feed", path: "/feed", icon: MessagesSquare },
    { section: "Connect", label: "Events", path: "/events", icon: CalendarDays },

    { section: "More", label: "Leaderboard", path: "/leaderboard", icon: Trophy },
    { section: "More", label: "Newsroom", path: "/newsroom", icon: Newspaper },
    { section: "More", label: "Notifications", path: "/notifications", icon: Bell },
    { section: "More", label: "Help & support", path: "/support", icon: LifeBuoy },
  ],
  recruiter: [
    { section: "Overview", label: "Dashboard", path: "/recruiter/dashboard", icon: LayoutDashboard },

    { section: "Hiring", label: "Post & manage jobs", path: "/recruiter/jobs", icon: Briefcase },
    { section: "Hiring", label: "Find talent", path: "/recruiter/talent", icon: Search },
    { section: "Hiring", label: "Browse jobs", path: "/jobs", icon: Briefcase },

    { section: "Connect", label: "Community feed", path: "/feed", icon: MessagesSquare },
    { section: "Connect", label: "Events", path: "/events", icon: CalendarDays },

    { section: "More", label: "Newsroom", path: "/newsroom", icon: Newspaper },
    { section: "More", label: "Notifications", path: "/notifications", icon: Bell },
    { section: "More", label: "Help & support", path: "/support", icon: LifeBuoy },
  ],
  super_admin: [
    { section: "Overview", label: "Dashboard", path: "/admin/dashboard", icon: LayoutDashboard },

    { section: "Operations", label: "Verification queue", path: "/admin/verification", icon: ShieldCheck },
    { section: "Operations", label: "Support queue", path: "/admin/support", icon: LifeBuoy },
    { section: "Operations", label: "Project reviews", path: "/mentor/reviews", icon: ClipboardCheck },

    { section: "More", label: "Notifications", path: "/notifications", icon: Bell },
    { section: "More", label: "Newsroom", path: "/newsroom", icon: Newspaper },
  ],
};

export function navItemsFor(role: string | undefined): NavItem[] {
  if (role && role in NAV_BY_ROLE) {
    return NAV_BY_ROLE[role as PersonaRole];
  }
  return [];
}
