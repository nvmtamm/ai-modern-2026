import { useEffect, useState } from "react";
import type { MemberSummary, Role } from "@/contracts/team";

export interface MemberCardProps {
  member: MemberSummary;
  onSelectMember?: (id: string) => void;
}

interface RoleVisualTheme {
  accentBar: string;
  badge: string;
  fallbackGradient: string;
}

const ROLE_THEMES: Record<Role, RoleVisualTheme> = {
  PM: {
    accentBar: "bg-blue-600",
    badge: "bg-blue-50 text-blue-700 ring-blue-200",
    fallbackGradient: "from-blue-600 to-indigo-700",
  },
  BA: {
    accentBar: "bg-emerald-600",
    badge: "bg-emerald-50 text-emerald-700 ring-emerald-200",
    fallbackGradient: "from-emerald-600 to-teal-700",
  },
  FE: {
    accentBar: "bg-indigo-600",
    badge: "bg-indigo-50 text-indigo-700 ring-indigo-200",
    fallbackGradient: "from-indigo-600 to-violet-700",
  },
  BE: {
    accentBar: "bg-sky-600",
    badge: "bg-sky-50 text-sky-700 ring-sky-200",
    fallbackGradient: "from-slate-700 to-sky-700",
  },
};

function getMemberInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  const first = parts.at(0);
  const last = parts.at(-1);
  if (!first) {
    return "?";
  }
  if (!last || parts.length === 1) {
    return first.slice(0, 2).toUpperCase();
  }
  return `${first.charAt(0)}${last.charAt(0)}`.toUpperCase();
}

/** Member summary card with role accent, avatar image fallback, skills, and detail trigger. */
export function MemberCard({ member, onSelectMember }: MemberCardProps) {
  const [hasImageError, setHasImageError] = useState(false);

  useEffect(() => {
    setHasImageError(false);
  }, [member.avatarUrl]);

  const theme = ROLE_THEMES[member.role];
  const initials = getMemberInitials(member.name);
  const shouldShowFallback = hasImageError || member.avatarUrl.trim().length === 0;

  return (
    <article
      data-testid={`member-card-${member.id}`}
      className="group flex h-full flex-col overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-sm transition duration-200 hover:-translate-y-0.5 hover:border-blue-400/50 hover:shadow-lg hover:shadow-slate-200/60"
    >
      <div className={`h-1.5 w-full ${theme.accentBar}`} aria-hidden="true" />

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-start gap-3.5">
          {shouldShowFallback ? (
            <div
              data-testid="avatar-fallback"
              role="img"
              aria-label={`Ảnh đại diện mặc định của ${member.name}`}
              className={`relative flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-gradient-to-br ${theme.fallbackGradient} text-lg font-bold tracking-wide text-white shadow-sm ring-1 ring-inset ring-white/20`}
            >
              <svg
                aria-hidden="true"
                viewBox="0 0 64 64"
                className="pointer-events-none absolute inset-0 h-full w-full opacity-20"
              >
                <circle cx="52" cy="12" r="20" fill="currentColor" />
                <circle cx="10" cy="54" r="16" fill="currentColor" />
              </svg>
              <span className="relative">{initials}</span>
            </div>
          ) : (
            <img
              src={member.avatarUrl}
              alt={`Ảnh đại diện của ${member.name}`}
              loading="lazy"
              onError={() => setHasImageError(true)}
              className="h-16 w-16 shrink-0 rounded-2xl bg-slate-100 object-cover ring-1 ring-slate-200"
            />
          )}

          <div className="min-w-0 flex-1">
            <span
              className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-bold tracking-wide ring-1 ring-inset ${theme.badge}`}
            >
              {member.role}
            </span>
            <h3 className="mt-1.5 text-lg font-bold leading-snug text-slate-900 break-words">
              {member.name}
            </h3>
            <p className="mt-0.5 text-sm font-medium leading-snug text-slate-600 break-words">
              {member.title}
            </p>
          </div>
        </div>

        <p className="mt-4 text-sm leading-relaxed text-slate-600 break-words">
          {member.shortBio}
        </p>

        <ul
          aria-label={`Kỹ năng của ${member.name}`}
          className="mt-4 flex flex-wrap gap-1.5"
        >
          {member.skills.map((skill) => (
            <li
              key={skill}
              className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700 ring-1 ring-inset ring-slate-200/80 break-words"
            >
              {skill}
            </li>
          ))}
        </ul>

        <div className="mt-auto pt-5">
          <button
            type="button"
            onClick={() => onSelectMember?.(member.id)}
            className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
          >
            <span>Xem chi tiết</span>
            <svg
              aria-hidden="true"
              viewBox="0 0 20 20"
              fill="currentColor"
              className="h-4 w-4"
            >
              <path
                fillRule="evenodd"
                d="M3 10a.75.75 0 0 1 .75-.75h10.638L10.23 5.29a.75.75 0 1 1 1.04-1.08l5.5 5.25a.75.75 0 0 1 0 1.08l-5.5 5.25a.75.75 0 1 1-1.04-1.08l4.158-3.96H3.75A.75.75 0 0 1 3 10Z"
                clipRule="evenodd"
              />
            </svg>
          </button>
        </div>
      </div>
    </article>
  );
}
