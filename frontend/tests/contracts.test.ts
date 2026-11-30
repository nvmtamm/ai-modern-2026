import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import {
  ApiErrorSchema,
  MemberDetailResponseSchema,
  MemberDetailSchema,
  MembersListResponseSchema,
  ROLE_FILTER_OPTIONS,
  RoleEnumSchema,
  TeamResponseSchema,
  TeamSeedDataSchema,
  toMemberSummary,
} from "@/contracts/team";
import { createFetchTeamClient, TeamApiError } from "@/lib/teamClient";

const SEED_PATH = path.resolve(process.cwd(), "../data/team-seed.json");
const OPENAPI_PATH = path.resolve(process.cwd(), "../contracts/openapi.json");

describe("Frontend Shared Contracts (#4)", () => {
  it("validates ../data/team-seed.json with all 4 core roles and nvmtamm@gmail.com", () => {
    const raw = JSON.parse(fs.readFileSync(SEED_PATH, "utf-8"));
    const parsed = TeamSeedDataSchema.safeParse(raw);

    expect(parsed.success).toBe(true);
    if (!parsed.success) return;

    expect(parsed.data.team.contactEmail).toBe("nvmtamm@gmail.com");
    expect(parsed.data.members).toHaveLength(4);
    expect(new Set(parsed.data.members.map((m) => m.role))).toEqual(
      new Set(["PM", "BA", "FE", "BE"]),
    );
  });

  it("matches OpenAPI RoleEnum values and rejects invalid roles/emails", () => {
    const openapi = JSON.parse(fs.readFileSync(OPENAPI_PATH, "utf-8"));
    expect(openapi.components.schemas.RoleEnum.enum).toEqual(["PM", "BA", "FE", "BE"]);
    expect(ROLE_FILTER_OPTIONS).toEqual(["All", "PM", "BA", "FE", "BE"]);

    expect(RoleEnumSchema.safeParse("QA").success).toBe(false);
    const raw = JSON.parse(fs.readFileSync(SEED_PATH, "utf-8"));
    expect(
      MemberDetailSchema.safeParse({
        ...raw.members[0],
        links: { email: "invalid-email" },
      }).success,
    ).toBe(false);
  });

  it("validates response envelopes and rejects malformed JSON in TeamApiClient", async () => {
    const raw = JSON.parse(fs.readFileSync(SEED_PATH, "utf-8"));
    const seed = TeamSeedDataSchema.parse(raw);

    expect(TeamResponseSchema.safeParse({ team: seed.team }).success).toBe(true);
    expect(
      MembersListResponseSchema.safeParse({
        members: seed.members.map(toMemberSummary),
        total: 4,
      }).success,
    ).toBe(true);
    expect(MemberDetailResponseSchema.safeParse({ member: seed.members[0] }).success).toBe(true);
    expect(
      ApiErrorSchema.safeParse({
        error: { code: "MEMBER_NOT_FOUND", message: "Not found" },
      }).success,
    ).toBe(true);

    const fakeFetch: typeof fetch = async () =>
      new Response(
        JSON.stringify({ error: { code: "INVALID_ROLE", message: "Bad role" } }),
        { status: 400, headers: { "Content-Type": "application/json" } },
      );

    const client = createFetchTeamClient("http://localhost:5000", fakeFetch);
    await expect(client.listMembers("PM")).rejects.toBeInstanceOf(TeamApiError);
  });
});
