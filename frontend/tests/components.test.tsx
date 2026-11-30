import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import type {
  MemberDetail,
  MemberSummary,
  RoleFilter,
  TeamOverview,
} from "@/contracts/team";
import type { TeamApiClient } from "@/lib/teamClient";
import HomePage from "@/pages/HomePage";

const MOCK_TEAM: TeamOverview = {
  name: "Team VETERAN · FPTU HCMC",
  slogan: "Build. Solve. Grow. — Backend-First Engineering & Autonomous AI Systems",
  description:
    "Đội ngũ kỹ sư phần mềm tại FPT University HCMC, tập trung xây dựng kiến trúc Backend vững chắc, hệ thống AI đa tác tử và giao diện React hiện đại.",
  ctaLabel: "Khám phá đội ngũ",
  ctaHref: "#team",
  contactEmail: "nvmtamm@gmail.com",
  githubUrl: "https://github.com/nvmtamm",
  highlights: [
    "3rd Prize — SEAL Hackathon 2026 (FPT University & FPT Software)",
    "100% Full Academic Scholarship — FPT University HCMC",
  ],
};

const PM_MEMBER: MemberSummary = {
  id: "nguyen-van-minh-tam",
  name: "Nguyễn Văn Minh Tâm",
  role: "PM",
  title: "Team Leader & Product / Technical Lead",
  avatarUrl: "https://example.com/avatars/minh-tam.png",
  shortBio: "Định hướng sản phẩm, kiến trúc backend & hệ thống AI đa tác tử.",
  skills: ["Product Planning", "System Architecture", "ASP.NET Core"],
};

const BA_MEMBER: MemberSummary = {
  id: "nguyen-le-ky-thu",
  name: "Nguyễn Lê Kỳ Thư",
  role: "BA",
  title: "Business Analyst & Data Analytics",
  avatarUrl: "https://example.com/avatars/ky-thu.png",
  shortBio: "Phân tích nghiệp vụ, chuẩn hóa User Story/SRS và dữ liệu người dùng.",
  skills: ["Business Analysis", "SRS & User Stories", "Data Analytics"],
};

const FE_MEMBER: MemberSummary = {
  id: "nguyen-ngoc-anh",
  name: "Nguyễn Ngọc Anh",
  role: "FE",
  title: "Frontend Developer & AI/ML UI Engineer",
  avatarUrl: "https://example.com/avatars/ngoc-anh.png",
  shortBio: "Phát triển giao diện web hiện đại với React 19, TypeScript và Tailwind CSS.",
  skills: ["React 19", "TypeScript", "Tailwind CSS v4"],
};

const BE_MEMBER: MemberSummary = {
  id: "ngo-thi-kim-ngan",
  name: "Ngô Thị Kim Ngân",
  role: "BE",
  title: "Backend & IoT Systems Engineer",
  avatarUrl: "https://example.com/avatars/kim-ngan.png",
  shortBio: "Thiết kế Backend API, xử lý nghiệp vụ agent và đóng gói microservice.",
  skills: ["ASP.NET Core", "FastAPI", "Docker Compose"],
};

const MOCK_MEMBERS: MemberSummary[] = [PM_MEMBER, BA_MEMBER, FE_MEMBER, BE_MEMBER];

const MOCK_MEMBER_DETAIL: MemberDetail = {
  ...PM_MEMBER,
  experience: [
    {
      company: "Team VETERAN — SEAL Hackathon 2026",
      position: "Team Leader & Lead Architect",
      period: "2026",
      summary: "Điều phối team xây dựng Aegis-IoT đạt Giải Ba SEAL Hackathon 2026.",
    },
  ],
  featuredProjects: [
    {
      name: "Aegis-IoT",
      role: "Team Leader",
      description: "Nền tảng vận hành & chẩn đoán IoT tự chủ 5 lớp.",
      techStack: ["TypeScript", "Python", "Docker"],
      url: "https://github.com/nvmtamm/iot-smart-home-ai-ops",
    },
  ],
  links: {
    email: "nvmtamm@gmail.com",
    github: "https://github.com/nvmtamm",
  },
};

function createFakeClient(overrides?: Partial<TeamApiClient>): {
  client: TeamApiClient;
  getTeamSpy: ReturnType<typeof vi.fn<TeamApiClient["getTeam"]>>;
  listMembersSpy: ReturnType<typeof vi.fn<TeamApiClient["listMembers"]>>;
  getMemberByIdSpy: ReturnType<typeof vi.fn<TeamApiClient["getMemberById"]>>;
} {
  const getTeamSpy = vi.fn<TeamApiClient["getTeam"]>(
    overrides?.getTeam ?? (async () => MOCK_TEAM),
  );
  const listMembersSpy = vi.fn<TeamApiClient["listMembers"]>(
    overrides?.listMembers ??
      (async (role?: RoleFilter) => {
        if (!role || role === "All") {
          return MOCK_MEMBERS;
        }
        return MOCK_MEMBERS.filter((member) => member.role === role);
      }),
  );
  const getMemberByIdSpy = vi.fn<TeamApiClient["getMemberById"]>(
    overrides?.getMemberById ?? (async () => MOCK_MEMBER_DETAIL),
  );

  return {
    client: {
      getTeam: getTeamSpy,
      listMembers: listMembersSpy,
      getMemberById: getMemberByIdSpy,
    },
    getTeamSpy,
    listMembersSpy,
    getMemberByIdSpy,
  };
}

function createDeferred<T>(): {
  promise: Promise<T>;
  resolve: (value: T) => void;
  reject: (reason?: unknown) => void;
} {
  let resolve: (value: T) => void = () => undefined;
  let reject: (reason?: unknown) => void = () => undefined;
  const promise = new Promise<T>((res, rej) => {
    resolve = res;
    reject = rej;
  });
  return { promise, resolve, reject };
}

describe("HomePage (#6)", () => {
  it("AC1: renders Hero/About with team info, highlights, mailto, GitHub link, #team CTA, and footer contacts", async () => {
    const { client } = createFakeClient();

    render(<HomePage client={client} />);

    const hero = await screen.findByRole("banner");
    expect(within(hero).getByRole("heading", { name: MOCK_TEAM.name })).toBeInTheDocument();
    expect(within(hero).getByText(MOCK_TEAM.slogan)).toBeInTheDocument();
    expect(within(hero).getByText(MOCK_TEAM.description)).toBeInTheDocument();

    for (const highlight of MOCK_TEAM.highlights ?? []) {
      expect(within(hero).getByText(highlight)).toBeInTheDocument();
    }

    const emailLink = within(hero).getByRole("link", { name: /nvmtamm@gmail\.com/i });
    expect(emailLink).toHaveAttribute("href", "mailto:nvmtamm@gmail.com");

    const githubLink = within(hero).getByRole("link", { name: /github/i });
    expect(githubLink).toHaveAttribute("href", MOCK_TEAM.githubUrl);

    const ctaLink = within(hero).getByRole("link", { name: MOCK_TEAM.ctaLabel });
    expect(ctaLink).toHaveAttribute("href", "#team");

    expect(document.getElementById("team")).not.toBeNull();

    const footer = screen.getByRole("contentinfo");
    expect(within(footer).getByRole("link", { name: /nvmtamm@gmail\.com/i })).toHaveAttribute(
      "href",
      "mailto:nvmtamm@gmail.com",
    );
    expect(within(footer).getByRole("link", { name: /github/i })).toHaveAttribute(
      "href",
      MOCK_TEAM.githubUrl,
    );
  });

  it("AC2: renders 4 member cards (PM, BA, FE, BE) with responsive grid, Xem chi tiết action, and avatar fallback on error", async () => {
    const user = userEvent.setup();
    const onSelectMember = vi.fn<(id: string) => void>();
    const { client } = createFakeClient();

    render(<HomePage client={client} onSelectMember={onSelectMember} />);

    await screen.findByText(PM_MEMBER.name);

    const grid = screen.getByTestId("team-grid");
    expect(grid.className).toContain("grid-cols-1");
    expect(grid.className).toContain("md:grid-cols-2");
    expect(grid.className).toContain("lg:grid-cols-4");

    for (const member of MOCK_MEMBERS) {
      const card = screen.getByTestId(`member-card-${member.id}`);
      expect(within(card).getByText(member.name)).toBeInTheDocument();
      expect(within(card).getByText(member.role)).toBeInTheDocument();
      expect(within(card).getByText(member.title)).toBeInTheDocument();
      expect(within(card).getByText(member.shortBio)).toBeInTheDocument();
      for (const skill of member.skills) {
        expect(within(card).getByText(skill)).toBeInTheDocument();
      }
      expect(within(card).getByRole("img", { name: new RegExp(member.name, "i") })).toHaveAttribute(
        "src",
        member.avatarUrl,
      );
      expect(within(card).getByRole("button", { name: /xem chi tiết/i })).toBeInTheDocument();
    }

    const firstCard = screen.getByTestId(`member-card-${PM_MEMBER.id}`);
    const firstImg = within(firstCard).getByRole("img", {
      name: new RegExp(PM_MEMBER.name, "i"),
    });
    fireEvent.error(firstImg);

    await waitFor(() => {
      expect(firstCard.querySelector("img")).toBeNull();
    });
    const fallback = within(firstCard).getByTestId("avatar-fallback");
    expect(fallback).toBeInTheDocument();
    expect(fallback).toHaveTextContent("NT");

    const thirdCard = screen.getByTestId(`member-card-${FE_MEMBER.id}`);
    await user.click(within(thirdCard).getByRole("button", { name: /xem chi tiết/i }));
    expect(onSelectMember).toHaveBeenCalledTimes(1);
    expect(onSelectMember).toHaveBeenCalledWith(FE_MEMBER.id);
  });

  it("AC3: filters members by role (All, PM, BA, FE, BE), updates aria-pressed, and shows friendly empty state with reset action", async () => {
    const user = userEvent.setup();
    const { client, listMembersSpy } = createFakeClient({
      listMembers: async (role?: RoleFilter) => {
        if (!role || role === "All") {
          return MOCK_MEMBERS;
        }
        if (role === "BE") {
          return [];
        }
        return MOCK_MEMBERS.filter((member) => member.role === role);
      },
    });

    render(<HomePage client={client} />);

    await screen.findByText(PM_MEMBER.name);

    const allButton = screen.getByRole("button", { name: "All" });
    const pmButton = screen.getByRole("button", { name: "PM" });
    const baButton = screen.getByRole("button", { name: "BA" });
    const feButton = screen.getByRole("button", { name: "FE" });
    const beButton = screen.getByRole("button", { name: "BE" });

    expect(allButton).toHaveAttribute("aria-pressed", "true");
    expect(pmButton).toHaveAttribute("aria-pressed", "false");
    expect(baButton).toHaveAttribute("aria-pressed", "false");
    expect(feButton).toHaveAttribute("aria-pressed", "false");
    expect(beButton).toHaveAttribute("aria-pressed", "false");

    await user.click(pmButton);

    await waitFor(() => {
      expect(pmButton).toHaveAttribute("aria-pressed", "true");
      expect(allButton).toHaveAttribute("aria-pressed", "false");
    });
    expect(listMembersSpy).toHaveBeenCalledWith("PM");
    expect(screen.getByText(PM_MEMBER.name)).toBeInTheDocument();
    expect(screen.queryByText(BA_MEMBER.name)).not.toBeInTheDocument();

    await user.click(beButton);

    await waitFor(() => {
      expect(beButton).toHaveAttribute("aria-pressed", "true");
      expect(screen.getByTestId("team-empty-state")).toBeInTheDocument();
    });
    expect(listMembersSpy).toHaveBeenCalledWith("BE");
    expect(screen.queryByText(PM_MEMBER.name)).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /xem tất cả thành viên/i }));

    await waitFor(() => {
      expect(allButton).toHaveAttribute("aria-pressed", "true");
      expect(screen.getByText(FE_MEMBER.name)).toBeInTheDocument();
    });
    expect(listMembersSpy).toHaveBeenCalledWith("All");
  });

  it("AC4: displays loading skeletons while requests are pending and recovers via Retry button on API failure", async () => {
    const user = userEvent.setup();
    const deferredTeam = createDeferred<TeamOverview>();
    const deferredMembers = createDeferred<MemberSummary[]>();

    let shouldFail = true;

    const { client, getTeamSpy, listMembersSpy } = createFakeClient({
      getTeam: async () => {
        if (shouldFail) {
          return deferredTeam.promise;
        }
        return MOCK_TEAM;
      },
      listMembers: async (role?: RoleFilter) => {
        if (shouldFail) {
          return deferredMembers.promise;
        }
        if (!role || role === "All") {
          return MOCK_MEMBERS;
        }
        return MOCK_MEMBERS.filter((member) => member.role === role);
      },
    });

    render(<HomePage client={client} />);

    expect(screen.getByTestId("team-loading-skeleton")).toBeInTheDocument();
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();

    deferredTeam.reject(new Error("Network error"));
    deferredMembers.reject(new Error("Network error"));

    const alert = await screen.findByRole("alert");
    expect(alert).toBeInTheDocument();
    expect(screen.queryByTestId("team-loading-skeleton")).not.toBeInTheDocument();

    const retryButton = screen.getByRole("button", { name: /thử lại/i });
    expect(retryButton).toBeInTheDocument();

    shouldFail = false;
    await user.click(retryButton);

    await waitFor(() => {
      expect(screen.queryByRole("alert")).not.toBeInTheDocument();
      expect(screen.getByText(PM_MEMBER.name)).toBeInTheDocument();
      expect(screen.getByText(BE_MEMBER.name)).toBeInTheDocument();
    });
    expect(getTeamSpy).toHaveBeenCalledTimes(2);
    expect(listMembersSpy).toHaveBeenCalledTimes(2);
  });

  it("AC4: keeps Hero visible and retries member list cleanly when only listMembers fails", async () => {
    const user = userEvent.setup();
    let failMembers = true;

    const { client, listMembersSpy } = createFakeClient({
      listMembers: async (role?: RoleFilter) => {
        if (failMembers) {
          throw new Error("503 Service Unavailable");
        }
        if (!role || role === "All") {
          return MOCK_MEMBERS;
        }
        return MOCK_MEMBERS.filter((member) => member.role === role);
      },
    });

    render(<HomePage client={client} />);

    const hero = await screen.findByRole("banner");
    expect(within(hero).getByRole("heading", { name: MOCK_TEAM.name })).toBeInTheDocument();

    const alert = await screen.findByRole("alert");
    expect(alert).toBeInTheDocument();

    failMembers = false;
    await user.click(screen.getByRole("button", { name: /thử lại/i }));

    await waitFor(() => {
      expect(screen.queryByRole("alert")).not.toBeInTheDocument();
      expect(screen.getByText(PM_MEMBER.name)).toBeInTheDocument();
      expect(screen.getByText(FE_MEMBER.name)).toBeInTheDocument();
    });
    expect(listMembersSpy).toHaveBeenCalledTimes(2);
  });

  it("AC3/AC4: shows loading skeletons while switching role filters and handles omitted onSelectMember safely", async () => {
    const user = userEvent.setup();
    const deferredFilter = createDeferred<MemberSummary[]>();

    const { client } = createFakeClient({
      listMembers: async (role?: RoleFilter) => {
        if (role === "FE") {
          return deferredFilter.promise;
        }
        return MOCK_MEMBERS;
      },
    });

    render(<HomePage client={client} />);

    await screen.findByText(PM_MEMBER.name);

    const firstCard = screen.getByTestId(`member-card-${PM_MEMBER.id}`);
    await user.click(within(firstCard).getByRole("button", { name: /xem chi tiết/i }));

    await user.click(screen.getByRole("button", { name: "FE" }));

    expect(screen.getByTestId("team-loading-skeleton")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "FE" })).toHaveAttribute("aria-pressed", "true");

    deferredFilter.resolve([FE_MEMBER]);

    await waitFor(() => {
      expect(screen.queryByTestId("team-loading-skeleton")).not.toBeInTheDocument();
      expect(screen.getByText(FE_MEMBER.name)).toBeInTheDocument();
    });
    expect(screen.queryByText(PM_MEMBER.name)).not.toBeInTheDocument();
  });
});
