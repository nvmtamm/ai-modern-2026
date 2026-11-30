import { motion } from "framer-motion";
import { ArrowDown, CheckCircle2, GitBranch, Mail } from "lucide-react";
import type { TeamOverview } from "@/contracts/team";

export interface HeroSectionProps {
  team: TeamOverview;
}

/** Bright light-mode glassmorphic landing hero with subtle backdrop and motion entrance. */
export function HeroSection({ team }: HeroSectionProps) {
  const highlights = team.highlights ?? [];

  return (
    <header
      id="top"
      className="relative overflow-hidden border-b border-slate-200/80 bg-gradient-to-br from-white via-sky-50/70 to-indigo-50/70 text-slate-900"
    >
      <img
        src="/images/hero-bg.png"
        alt=""
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center opacity-15"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 left-1/4 h-80 w-96 rounded-full bg-sky-300/25 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 right-1/4 h-80 w-96 rounded-full bg-indigo-300/20 blur-3xl"
      />

      <div className="relative mx-auto max-w-7xl px-4 pt-6 pb-16 sm:px-6 sm:pt-8 sm:pb-24 lg:px-8 lg:pb-28">
        <motion.nav
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          aria-label="Điều hướng chính"
          className="mb-12 flex items-center justify-between gap-4"
        >
          <span className="glass-pill rounded-full px-3.5 py-1.5 font-mono text-xs font-semibold tracking-wider text-slate-700">
            nvmtamm / team-veteran
          </span>
          <div className="glass-pill inline-flex items-center gap-1 rounded-full p-1">
            <a
              href="#top"
              className="rounded-full px-3.5 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-100 hover:text-slate-950"
            >
              Tổng quan
            </a>
            <a
              href="#team"
              className="rounded-full px-3.5 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-100 hover:text-slate-950"
            >
              Đội ngũ
            </a>
            <a
              href={`mailto:${team.contactEmail}`}
              className="rounded-full bg-blue-600 px-3.5 py-1.5 text-xs font-semibold text-white shadow-xs transition hover:bg-blue-500"
            >
              Liên hệ
            </a>
          </div>
        </motion.nav>

        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.05 }}
          className="glass-pill inline-flex max-w-full items-center gap-2 rounded-full px-4 py-1.5 text-xs font-semibold tracking-wide text-blue-700"
        >
          <span
            aria-hidden="true"
            className="h-2 w-2 shrink-0 animate-pulse rounded-full bg-blue-600"
          />
          <span className="truncate">Engineering Portfolio · PM · BA · FE · BE</span>
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="mt-5 max-w-4xl text-3xl font-bold tracking-tight text-slate-950 break-words sm:text-5xl lg:text-6xl"
        >
          {team.name}
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.15 }}
          className="mt-4 max-w-3xl text-lg font-semibold leading-snug text-blue-700 break-words sm:text-xl"
        >
          {team.slogan}
        </motion.p>

        <motion.p
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="mt-5 max-w-3xl text-base leading-relaxed text-slate-700 break-words sm:text-lg"
        >
          {team.description}
        </motion.p>

        {highlights.length > 0 ? (
          <motion.ul
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.25 }}
            aria-label="Thành tích nổi bật"
            className="mt-8 grid grid-cols-1 gap-3.5 md:grid-cols-3"
          >
            {highlights.map((highlight) => (
              <li
                key={highlight}
                className="glass-panel flex items-start gap-2.5 rounded-2xl px-4 py-3.5 text-sm leading-snug text-slate-800 transition hover:border-blue-300"
              >
                <CheckCircle2
                  aria-hidden="true"
                  className="mt-0.5 h-4 w-4 shrink-0 text-blue-600"
                />
                <span className="min-w-0 break-words">{highlight}</span>
              </li>
            ))}
          </motion.ul>
        ) : null}

        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.3 }}
          className="mt-10 flex flex-wrap items-center gap-3.5"
        >
          <a
            href={team.ctaHref}
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-sky-500 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-blue-600/20 transition hover:brightness-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
          >
            <span>{team.ctaLabel}</span>
            <ArrowDown aria-hidden="true" className="h-4 w-4" />
          </a>

          <a
            href={`mailto:${team.contactEmail}`}
            className="glass-pill inline-flex min-h-11 max-w-full items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold text-slate-800 transition hover:border-blue-400 hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
          >
            <Mail aria-hidden="true" className="h-4 w-4 shrink-0 text-blue-600" />
            <span className="truncate">{team.contactEmail}</span>
          </a>

          {team.githubUrl ? (
            <a
              href={team.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="glass-pill inline-flex min-h-11 items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold text-slate-800 transition hover:border-blue-400 hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
            >
              <GitBranch aria-hidden="true" className="h-4 w-4 shrink-0 text-slate-700" />
              <span>GitHub</span>
            </a>
          ) : null}
        </motion.div>
      </div>
    </header>
  );
}
