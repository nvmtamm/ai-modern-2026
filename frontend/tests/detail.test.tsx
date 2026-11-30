import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it } from "vitest";
import type { MemberDetail, MemberSummary, TeamOverview } from "@/contracts/team";
import { TeamApiError, type TeamApiClient } from "@/lib/teamClient";
import App from "@/App";

const TEAM: TeamOverview = {
  name: "Team VETERAN · FPTU HCMC",
  slogan: "Build. Solve. Grow.",
  description: "Đội ngũ kỹ sư trẻ tại FPT University HCMC.",
  ctaLabel: "Khám phá đội ngũ",
  ctaHref: "#team",
  contactEmail: "nvmtamm@gmail.com",
  githubUrl: "https://github.com/nvmtamm",
};

const MEMBERS: MemberSummary[] = [
  {
    id: "nguyen-van-minh-tam",
    name: "Nguyễn Văn Minh Tâm",
    role: "PM",
    title: "Team Leader & Product Lead",
    avatarUrl: "https://example.com/pm.png",
    shortBio: "Định hướng sản phẩm & kiến trúc.",
    skills: ["Product Roadmap", "ASP.NET Core"],
  },
  {
    id: "ngo-thi-kim-ngan",
    name: "Ngô Thị Kim Ngân",
    role: "BE",
    title: "Backend & IoT Systems Engineer",
    avatarUrl: "https://example.com/be.png",
    shortBio: "Thiết kế Backend API và Docker.",
    skills: ["FastAPI", "Docker"],
  },
];

const DETAIL_BE: MemberDetail = {
  ...MEMBERS[1]!,
  experience: [
    {
      company: "Team VETERAN — SEAL Hackathon 2026",
      position: "Backend & IoT Systems Engineer",
      period: "2026",
      summary: "Thiết kế Agent & Business Logic cho Aegis-IoT.",
    },
  ],
  featuredProjects: [
    {
      name: "Aegis-IoT Backend",
      role: "Backend Engineer",
      description: "Xử lý luồng sự kiện MQTT & RabbitMQ.",
      techStack: ["Python", "FastAPI", "TimescaleDB"],
      url: "https://github.com/nvmtamm/iot-smart-home-ai-ops",
    },
  ],
  links: {
    email: "nvmtamm@gmail.com",
    github: "https://github.com/nvmtamm/dotnet-backend-journey",
  },
};

function makeClient(overrides: Partial<TeamApiClient> = {}): TeamApiClient {
  return {
    getTeam: async () => TEAM,
    listMembers: async (role) =>
      role && role !== "All" ? MEMBERS.filter((m) => m.role === role) : MEMBERS,
    getMemberById: async (id) => {
      if (id === DETAIL_BE.id) return DETAIL_BE;
      throw new TeamApiError(404, "MEMBER_NOT_FOUND", `Team member '${id}' was not found.`);
    },
    ...overrides,
  };
}

describe("Member Detail Modal & Route (#7)", () => {
  beforeEach(() => {
    window.history.replaceState({}, "", "/");
  });

  it("opens detail modal on Xem chi tiết, syncs ?member= URL, and closes on Esc", async () => {
    const user = userEvent.setup();
    render(<App client={makeClient()} />);

    const viewButtons = await screen.findAllByRole("button", { name: /Xem chi tiết/i });
    expect(viewButtons).toHaveLength(2);

    await user.click(viewButtons[1]!);

    const dialog = await screen.findByRole("dialog");
    expect(dialog).toHaveTextContent("Aegis-IoT Backend");
    expect(dialog).toHaveTextContent("Team VETERAN — SEAL Hackathon 2026");
    expect(window.location.search).toBe("?member=ngo-thi-kim-ngan");

    const emailLink = dialog.querySelector('a[href="mailto:nvmtamm@gmail.com"]');
    expect(emailLink).not.toBeNull();
    const githubLink = dialog.querySelector(
      'a[href="https://github.com/nvmtamm/dotnet-backend-journey"]',
    );
    expect(githubLink).not.toBeNull();

    await user.keyboard("{Escape}");
    await waitFor(() => {
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    });
    expect(window.location.search).toBe("");
  });

  it("shows friendly 404 message when member id is unknown", async () => {
    window.history.replaceState({}, "", "/members/unknown-member");
    render(<App client={makeClient()} />);

    expect(await screen.findByText(/Không tìm thấy thành viên/i)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Quay lại danh sách/i })).toHaveAttribute(
      "href",
      "/",
    );
  });

  it("renders direct /members/:id route cleanly", async () => {
    window.history.replaceState({}, "", "/members/ngo-thi-kim-ngan");
    render(<App client={makeClient()} />);

    expect(await screen.findByText("Aegis-IoT Backend")).toBeInTheDocument();
    expect(screen.getByText("Ngô Thị Kim Ngân")).toBeInTheDocument();
  });
});
