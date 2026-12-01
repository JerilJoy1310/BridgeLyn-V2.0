import type { RouteStation } from "@bridgelyn/maya-kit";
import type { CareerRoadmap } from "@bridgelyn/jo-ai";

/** Jo's milestones as metro stops, captioned with the week each one starts. */
export function routeFrom(roadmap: CareerRoadmap): RouteStation[] {
  let week = 1;
  return roadmap.payload.milestones.map((m, i) => {
    const station: RouteStation = { label: m.title, caption: `W${week}`, state: i === 0 ? "current" : "next" };
    week += Math.max(1, Math.round(m.estimated_weeks));
    return station;
  });
}

/** Total weeks across a roadmap's milestones. */
export function roadmapWeeks(roadmap: CareerRoadmap): number {
  return roadmap.payload.milestones.reduce((sum, m) => sum + Math.max(1, Math.round(m.estimated_weeks)), 0);
}
