/**
 * @bridgelyn/jo-ai — public API.
 *
 * Federation target: feature module. Today exposes only the typed API client;
 * future components (JoChat, RoadmapView, GapView) live here and persona apps
 * consume them.
 */
export { joApi } from "./api/jo";

export type {
  CareerRoadmap,
  CareerRoadmapPayload,
  RoadmapMilestone,
  SkillGapItem,
  SkillGapPayload,
  SkillGapReport,
} from "./api/jo";
