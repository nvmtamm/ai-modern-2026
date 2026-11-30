import { z } from "zod";

export const RoleEnumSchema = z.enum(["PM", "BA", "FE", "BE"]);
export type Role = z.infer<typeof RoleEnumSchema>;

export const ROLE_FILTER_OPTIONS = ["All", "PM", "BA", "FE", "BE"] as const;
export type RoleFilter = (typeof ROLE_FILTER_OPTIONS)[number];

export const TeamOverviewSchema = z.object({
  name: z.string().min(1),
  slogan: z.string().min(1),
  description: z.string().min(1),
  ctaLabel: z.string().min(1),
  ctaHref: z.string().min(1),
  contactEmail: z.string().email(),
  githubUrl: z.string().url().optional(),
  highlights: z.array(z.string().min(1)).optional(),
});
export type TeamOverview = z.infer<typeof TeamOverviewSchema>;

export const ExperienceItemSchema = z.object({
  company: z.string().min(1),
  position: z.string().min(1),
  period: z.string().min(1),
  summary: z.string().min(1),
});
export type ExperienceItem = z.infer<typeof ExperienceItemSchema>;

export const FeaturedProjectSchema = z.object({
  name: z.string().min(1),
  role: z.string().min(1),
  description: z.string().min(1),
  techStack: z.array(z.string().min(1)).min(1),
  url: z.string().url().optional(),
});
export type FeaturedProject = z.infer<typeof FeaturedProjectSchema>;

export const ContactLinksSchema = z.object({
  email: z.string().email(),
  github: z.string().url().optional(),
  linkedin: z.string().url().optional(),
});
export type ContactLinks = z.infer<typeof ContactLinksSchema>;

export const MemberSummarySchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  role: RoleEnumSchema,
  title: z.string().min(1),
  avatarUrl: z.string().min(1),
  shortBio: z.string().min(1),
  skills: z.array(z.string().min(1)).min(1),
});
export type MemberSummary = z.infer<typeof MemberSummarySchema>;

export const MemberDetailSchema = MemberSummarySchema.extend({
  experience: z.array(ExperienceItemSchema).min(1),
  featuredProjects: z.array(FeaturedProjectSchema).min(1),
  links: ContactLinksSchema,
});
export type MemberDetail = z.infer<typeof MemberDetailSchema>;

export const TeamSeedDataSchema = z.object({
  team: TeamOverviewSchema,
  members: z.array(MemberDetailSchema).min(1),
});
export type TeamSeedData = z.infer<typeof TeamSeedDataSchema>;

export const TeamResponseSchema = z.object({
  team: TeamOverviewSchema,
});
export type TeamResponse = z.infer<typeof TeamResponseSchema>;

export const MembersListResponseSchema = z.object({
  members: z.array(MemberSummarySchema),
  total: z.number().int().nonnegative(),
});
export type MembersListResponse = z.infer<typeof MembersListResponseSchema>;

export const MemberDetailResponseSchema = z.object({
  member: MemberDetailSchema,
});
export type MemberDetailResponse = z.infer<typeof MemberDetailResponseSchema>;

export const HealthResponseSchema = z.object({
  status: z.literal("ok"),
  timestamp: z.string().min(1),
});
export type HealthResponse = z.infer<typeof HealthResponseSchema>;

export const ApiErrorSchema = z.object({
  error: z.object({
    code: z.enum(["INVALID_ROLE", "MEMBER_NOT_FOUND", "INTERNAL_ERROR"]),
    message: z.string().min(1),
  }),
});
export type ApiErrorPayload = z.infer<typeof ApiErrorSchema>;

/** Project full MemberDetail record down to summary card shape. */
export function toMemberSummary(member: MemberDetail): MemberSummary {
  return {
    id: member.id,
    name: member.name,
    role: member.role,
    title: member.title,
    avatarUrl: member.avatarUrl,
    shortBio: member.shortBio,
    skills: member.skills,
  };
}
