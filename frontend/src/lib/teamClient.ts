import {
  ApiErrorSchema,
  type MemberDetail,
  MemberDetailResponseSchema,
  type MemberSummary,
  MembersListResponseSchema,
  type RoleFilter,
  type TeamOverview,
  TeamResponseSchema,
} from "@/contracts/team";

export class TeamApiError extends Error {
  readonly status: number;
  readonly code: string;

  constructor(status: number, code: string, message: string) {
    super(message);
    this.name = "TeamApiError";
    this.status = status;
    this.code = code;
  }
}

/** Typed API client boundary consumed by React UI and component tests. */
export interface TeamApiClient {
  getTeam(): Promise<TeamOverview>;
  listMembers(role?: RoleFilter): Promise<MemberSummary[]>;
  getMemberById(id: string): Promise<MemberDetail>;
}

async function parseJsonSafe(response: Response): Promise<unknown> {
  try {
    return await response.json();
  } catch {
    return null;
  }
}

async function throwForErrorResponse(response: Response): Promise<never> {
  const raw = await parseJsonSafe(response);
  const parsedError = ApiErrorSchema.safeParse(raw);
  if (parsedError.success) {
    throw new TeamApiError(
      response.status,
      parsedError.data.error.code,
      parsedError.data.error.message,
    );
  }
  throw new TeamApiError(
    response.status,
    "HTTP_ERROR",
    `Không thể tải dữ liệu từ máy chủ (HTTP ${response.status}).`,
  );
}

/** Create a fetch-backed TeamApiClient validating every response with Zod. */
export function createFetchTeamClient(
  baseUrl = import.meta.env.VITE_API_BASE_URL ?? "",
  fetchImpl: typeof fetch = fetch,
): TeamApiClient {
  const normalizedBase = baseUrl.replace(/\/+$/, "");

  return {
    async getTeam(): Promise<TeamOverview> {
      const response = await fetchImpl(`${normalizedBase}/api/team`, {
        headers: { Accept: "application/json" },
      });
      if (!response.ok) {
        return throwForErrorResponse(response);
      }
      const parsed = TeamResponseSchema.safeParse(await parseJsonSafe(response));
      if (!parsed.success) {
        throw new TeamApiError(502, "INVALID_RESPONSE", "Dữ liệu tổng quan team không hợp lệ.");
      }
      return parsed.data.team;
    },

    async listMembers(role?: RoleFilter): Promise<MemberSummary[]> {
      const query = role && role !== "All" ? `?role=${encodeURIComponent(role)}` : "";
      const response = await fetchImpl(`${normalizedBase}/api/members${query}`, {
        headers: { Accept: "application/json" },
      });
      if (!response.ok) {
        return throwForErrorResponse(response);
      }
      const parsed = MembersListResponseSchema.safeParse(await parseJsonSafe(response));
      if (!parsed.success) {
        throw new TeamApiError(502, "INVALID_RESPONSE", "Dữ liệu danh sách thành viên không hợp lệ.");
      }
      return parsed.data.members;
    },

    async getMemberById(id: string): Promise<MemberDetail> {
      const response = await fetchImpl(`${normalizedBase}/api/members/${encodeURIComponent(id)}`, {
        headers: { Accept: "application/json" },
      });
      if (!response.ok) {
        return throwForErrorResponse(response);
      }
      const parsed = MemberDetailResponseSchema.safeParse(await parseJsonSafe(response));
      if (!parsed.success) {
        throw new TeamApiError(502, "INVALID_RESPONSE", "Dữ liệu chi tiết thành viên không hợp lệ.");
      }
      return parsed.data.member;
    },
  };
}
