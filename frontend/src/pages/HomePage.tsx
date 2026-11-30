import { useEffect, useMemo, useState } from "react";
import { HeroSection } from "@/components/HeroSection";
import { MemberCard } from "@/components/MemberCard";
import { RoleFilterBar } from "@/components/RoleFilterBar";
import {
  HeroLoadingSkeleton,
  TeamEmptyState,
  TeamErrorState,
  TeamLoadingSkeleton,
} from "@/components/StateViews";
import type { MemberSummary, RoleFilter, TeamOverview } from "@/contracts/team";
import { createFetchTeamClient, type TeamApiClient } from "@/lib/teamClient";

export interface HomePageProps {
  client?: TeamApiClient;
  onSelectMember?: (id: string) => void;
}

function getErrorMessage(error: unknown, fallback: string): string {
  if (error instanceof Error && error.message.trim().length > 0) {
    return error.message;
  }
  return fallback;
}

/** Main landing page orchestrating bright Hero, glassmorphic Team grid, role filter, and footer. */
export default function HomePage({ client, onSelectMember }: HomePageProps) {
  const resolvedClient = useMemo(
    () => client ?? createFetchTeamClient(),
    [client],
  );

  const [selectedRole, setSelectedRole] = useState<RoleFilter>("All");
  const [team, setTeam] = useState<TeamOverview | null>(null);
  const [teamLoading, setTeamLoading] = useState(true);
  const [teamError, setTeamError] = useState<string | null>(null);

  const [members, setMembers] = useState<MemberSummary[]>([]);
  const [membersLoading, setMembersLoading] = useState(true);
  const [membersError, setMembersError] = useState<string | null>(null);

  const [teamRetryTick, setTeamRetryTick] = useState(0);
  const [membersRetryTick, setMembersRetryTick] = useState(0);

  useEffect(() => {
    let cancelled = false;
    setTeamLoading(true);
    setTeamError(null);

    resolvedClient
      .getTeam()
      .then((overview) => {
        if (!cancelled) {
          setTeam(overview);
          setTeamLoading(false);
        }
      })
      .catch((error: unknown) => {
        if (!cancelled) {
          setTeamError(
            getErrorMessage(error, "Không thể tải thông tin tổng quan của team."),
          );
          setTeamLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [resolvedClient, teamRetryTick]);

  useEffect(() => {
    let cancelled = false;
    setMembersLoading(true);
    setMembersError(null);

    resolvedClient
      .listMembers(selectedRole)
      .then((list) => {
        if (!cancelled) {
          setMembers(list);
          setMembersLoading(false);
        }
      })
      .catch((error: unknown) => {
        if (!cancelled) {
          setMembersError(
            getErrorMessage(error, "Không thể tải danh sách thành viên."),
          );
          setMembersLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [resolvedClient, selectedRole, membersRetryTick]);

  const handleRetryTeam = () => {
    setTeamRetryTick((tick) => tick + 1);
    if (membersError !== null) {
      setMembersRetryTick((tick) => tick + 1);
    }
  };

  const handleRetryMembers = () => {
    setMembersRetryTick((tick) => tick + 1);
  };

  const contactEmail = team?.contactEmail ?? "nvmtamm@gmail.com";
  const githubUrl = team?.githubUrl ?? "https://github.com/nvmtamm";

  return (
    <div className="relative flex min-h-screen flex-col overflow-x-hidden bg-[#f4f7fb] text-slate-900">
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 top-1/3 h-96 bg-[radial-gradient(ellipse_at_center,rgba(56,189,248,0.16)_0%,transparent_70%)]"
      />

      {teamLoading ? (
        <HeroLoadingSkeleton />
      ) : team ? (
        <HeroSection team={team} />
      ) : (
        <header className="border-b border-slate-200 bg-white px-4 py-10 text-slate-950 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-7xl">
            <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
              Team VETERAN · FPTU HCMC
            </h1>
          </div>
        </header>
      )}

      <main className="relative flex-1">
        {teamError ? (
          <div className="mx-auto max-w-7xl px-4 pt-8 sm:px-6 lg:px-8">
            <TeamErrorState message={teamError} onRetry={handleRetryTeam} />
          </div>
        ) : null}

        <section
          id="team"
          aria-labelledby="team-heading"
          className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-16 lg:px-8"
        >
          <div className="flex flex-col gap-5 border-b border-slate-200/90 pb-6 md:flex-row md:items-end md:justify-between">
            <div className="min-w-0">
              <p className="font-mono text-xs font-bold uppercase tracking-widest text-blue-600">
                Core Engineering Team
              </p>
              <h2
                id="team-heading"
                className="mt-1.5 text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl"
              >
                Đội ngũ 4 vai trò cốt lõi
              </h2>
              <p className="mt-1.5 text-sm text-slate-600">
                Lọc nhanh theo chuyên môn PM, BA, FE, BE để xem năng lực và hồ sơ từng thành viên.
              </p>
            </div>

            <RoleFilterBar
              selectedRole={selectedRole}
              onSelectRole={setSelectedRole}
            />
          </div>

          <div className="mt-8">
            {membersLoading ? (
              <TeamLoadingSkeleton />
            ) : membersError ? (
              teamError ? null : (
                <TeamErrorState
                  message={membersError}
                  onRetry={handleRetryMembers}
                />
              )
            ) : members.length === 0 ? (
              <TeamEmptyState
                selectedRole={selectedRole}
                onResetFilter={() => setSelectedRole("All")}
              />
            ) : (
              <div
                data-testid="team-grid"
                className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4"
              >
                {members.map((member, index) => (
                  <MemberCard
                    key={member.id}
                    member={member}
                    index={index}
                    onSelectMember={onSelectMember}
                  />
                ))}
              </div>
            )}
          </div>
        </section>
      </main>

      <footer className="relative border-t border-slate-200/90 bg-white/80 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-8 text-sm text-slate-600 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <div className="min-w-0">
            <p className="font-semibold text-slate-900">
              {team?.name ?? "Team VETERAN · FPTU HCMC"}
            </p>
            <p className="mt-0.5 text-xs text-slate-500">
              Backend-First Engineering &amp; Autonomous AI Systems
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <a
              href={`mailto:${contactEmail}`}
              className="font-medium text-blue-700 underline-offset-4 transition hover:text-blue-600 hover:underline"
            >
              {contactEmail}
            </a>
            <a
              href={githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-slate-700 underline-offset-4 transition hover:text-blue-600 hover:underline"
            >
              GitHub
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
