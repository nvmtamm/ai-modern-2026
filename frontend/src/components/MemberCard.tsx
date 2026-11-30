import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { useEffect, useState } from "react";
import type { MemberSummary, Role } from "@/contracts/team";

export interface MemberCardProps {
  member: MemberSummary;
  onSelectMember?: (id: string) => void;
  index?: number;
}

interface RoleVisualTheme {
  accentGradient: string;
  badge: string;
  fallbackGradient: string;
}

const ROLE_THEMES: Record<Role, RoleVisualTheme> = {
  PM: {
    accentGradient: "from-blue-600 to-cyan-500",
    badge: "bg-blue-50 text-blue-700 ring-blue-200",
    fallbackGradient: "from-blue-600 to-indigo-700",
  },
  BA: {
    accentGradient: "from-emerald-600 to-teal-500",
    badge: "bg-emerald-50 text-emerald-700 ring-emerald-200",
    fallbackGradient: "from-emerald-600 to-teal-700",
  },
  FE: {
    accentGradient: "from-violet-600 to-fuchsia-500",
    badge: "bg-violet-50 text-violet-700 ring-violet-200",
    fallbackGradient: "from-indigo-600 to-violet-700",
  },
  BE: {
    accentGradient: "from-sky-600 to-amber-500",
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

/** Light glassmorphic member summary card with motion entrance, avatar fallback, skills, and detail trigger. */
export function MemberCard({ member, onSelectMember, index = 0 }: MemberCardProps) {
  const [hasImageError, setHasImageError] = useState(false);

  useEffect(() => {
    setHasImageError(false);
  }, [member.avatarUrl]);

  const theme = ROLE_THEMES[member.role];
  const initials = getMemberInitials(member.name);
  const shouldShowFallback = hasImageError || member.avatarUrl.trim().length === 0;

  return (
    <motion.article
      data-testid={`member-card-${member.id}`}
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.38, delay: Math.min(index * 0.06, 0.24) }}
      whileHover={{ y: -4 }}
      className="glass-card group flex h-full flex-col overflow-hidden rounded-2xl transition-colors duration-200"
    >
      <div
        className={`h-1.5 w-full bg-gradient-to-r ${theme.accentGradient}`}
        aria-hidden="true"
      />

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-start gap-3.5">
          {shouldShowFallback ? (
            <div
              data-testid="avatar-fallback"
              role="img"
              aria-label={`Ảnh đại diện mặc định của ${member.name}`}
              className={`relative flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-gradient-to-br ${theme.fallbackGradient} text-lg font-bold tracking-wide text-white shadow-sm ring-1 ring-white/40`}
            >
              <span className="relative">{initials}</span>
            </div>
          ) : (
            <img
              src={member.avatarUrl}
              alt={`Ảnh đại diện của ${member.name}`}
              loading="lazy"
              onError={() => setHasImageError(true)}
              className="h-16 w-16 shrink-0 rounded-2xl bg-slate-100 object-cover ring-1 ring-slate-200 transition duration-300 group-hover:ring-blue-400"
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
            <p className="mt-0.5 text-xs font-medium leading-snug text-slate-600 break-words">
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
              className="rounded-lg border border-slate-200/80 bg-white/80 px-2.5 py-1 text-xs font-medium text-slate-700 break-words"
            >
              {skill}
            </li>
          ))}
        </ul>

        <div className="mt-auto pt-5">
          <button
            type="button"
            onClick={() => onSelectMember?.(member.id)}
            className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-blue-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
          >
            <span>Xem chi tiết</span>
            <ArrowRight
              aria-hidden="true"
              className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1"
            />
          </button>
        </div>
      </div>
    </motion.article>
  );
}
