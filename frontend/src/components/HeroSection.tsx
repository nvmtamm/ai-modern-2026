import type { TeamOverview } from "@/contracts/team";

export interface HeroSectionProps {
  team: TeamOverview;
}

/** Landing hero showcasing team overview, highlights, contact channels, and primary CTA. */
export function HeroSection({ team }: HeroSectionProps) {
  const highlights = team.highlights ?? [];

  return (
    <header className="relative overflow-hidden border-b border-slate-800/80 bg-slate-950 text-slate-50">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,rgba(148,163,184,0.06)_1px,transparent_1px),linear-gradient(to_bottom,rgba(148,163,184,0.06)_1px,transparent_1px)] bg-[size:32px_32px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 left-1/2 h-80 w-full max-w-4xl -translate-x-1/2 rounded-full bg-blue-600/20 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 right-0 h-72 w-72 rounded-full bg-sky-500/15 blur-3xl"
      />

      <div className="relative mx-auto max-w-7xl px-4 pt-6 pb-14 sm:px-6 sm:pt-8 sm:pb-20 lg:px-8 lg:pb-24">
        <nav
          aria-label="Điều hướng chính"
          className="mb-10 flex items-center justify-between gap-4"
        >
          <span className="font-mono text-xs font-semibold tracking-wider text-slate-400">
            nvmtamm / team-veteran
          </span>
          <div className="inline-flex items-center gap-1 rounded-full border border-white/10 bg-slate-900/80 p-1 backdrop-blur-md shadow-lg shadow-black/20">
            <a
              href="#top"
              className="rounded-full px-3.5 py-1.5 text-xs font-medium text-slate-200 transition hover:bg-white/10 hover:text-white"
            >
              Tổng quan
            </a>
            <a
              href="#team"
              className="rounded-full px-3.5 py-1.5 text-xs font-medium text-slate-200 transition hover:bg-white/10 hover:text-white"
            >
              Đội ngũ
            </a>
            <a
              href={`mailto:${team.contactEmail}`}
              className="rounded-full bg-blue-600/90 px-3.5 py-1.5 text-xs font-semibold text-white transition hover:bg-blue-500"
            >
              Liên hệ
            </a>
          </div>
        </nav>

        <div className="inline-flex max-w-full items-center gap-2 rounded-full border border-sky-400/25 bg-sky-500/10 px-3.5 py-1.5 text-xs font-semibold tracking-wide text-sky-300 backdrop-blur-sm">
          <span
            aria-hidden="true"
            className="h-2 w-2 shrink-0 rounded-full bg-sky-400"
          />
          <span className="truncate">Engineering Portfolio · PM · BA · FE · BE</span>
        </div>

        <h1 className="mt-5 max-w-4xl text-3xl font-bold tracking-tight text-white break-words sm:text-4xl lg:text-5xl">
          {team.name}
        </h1>

        <p className="mt-4 max-w-3xl text-lg font-medium leading-snug text-sky-300 break-words sm:text-xl">
          {team.slogan}
        </p>

        <p className="mt-5 max-w-3xl text-base leading-relaxed text-slate-300 break-words sm:text-lg">
          {team.description}
        </p>

        {highlights.length > 0 ? (
          <ul
            aria-label="Thành tích nổi bật"
            className="mt-8 grid grid-cols-1 gap-3 md:grid-cols-3"
          >
            {highlights.map((highlight) => (
              <li
                key={highlight}
                className="flex items-start gap-2.5 rounded-xl border border-slate-800 bg-slate-900/75 px-4 py-3 text-sm leading-snug text-slate-200 backdrop-blur-sm"
              >
                <svg
                  aria-hidden="true"
                  viewBox="0 0 20 20"
                  fill="currentColor"
                  className="mt-0.5 h-4 w-4 shrink-0 text-sky-400"
                >
                  <path
                    fillRule="evenodd"
                    d="M10 18a8 8 0 1 0 0-16 8 8 0 0 0 0 16Zm3.857-9.809a.75.75 0 0 0-1.214-.882l-3.483 4.79-1.88-1.88a.75.75 0 1 0-1.06 1.061l2.5 2.5a.75.75 0 0 0 1.137-.089l4-5.5Z"
                    clipRule="evenodd"
                  />
                </svg>
                <span className="min-w-0 break-words">{highlight}</span>
              </li>
            ))}
          </ul>
        ) : null}

        <div className="mt-9 flex flex-wrap items-center gap-3">
          <a
            href={team.ctaHref}
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-blue-600/25 transition hover:bg-blue-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-950"
          >
            <span>{team.ctaLabel}</span>
            <svg
              aria-hidden="true"
              viewBox="0 0 20 20"
              fill="currentColor"
              className="h-4 w-4"
            >
              <path
                fillRule="evenodd"
                d="M10 3a.75.75 0 0 1 .75.75v10.638l3.96-4.158a.75.75 0 1 1 1.08 1.04l-5.25 5.5a.75.75 0 0 1-1.08 0l-5.25-5.5a.75.75 0 1 1 1.08-1.04l3.96 4.158V3.75A.75.75 0 0 1 10 3Z"
                clipRule="evenodd"
              />
            </svg>
          </a>

          <a
            href={`mailto:${team.contactEmail}`}
            className="inline-flex min-h-11 max-w-full items-center gap-2 rounded-xl border border-slate-700 bg-slate-900/90 px-4 py-2.5 text-sm font-medium text-slate-100 transition hover:border-sky-400/60 hover:bg-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-950"
          >
            <svg
              aria-hidden="true"
              viewBox="0 0 20 20"
              fill="currentColor"
              className="h-4 w-4 shrink-0 text-sky-400"
            >
              <path d="M3 4a2 2 0 0 0-2 2v1.161l8.441 4.221a1.25 1.25 0 0 0 1.118 0L19 7.162V6a2 2 0 0 0-2-2H3Z" />
              <path d="m19 8.839-7.77 3.885a2.75 2.75 0 0 1-2.46 0L1 8.839V14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V8.839Z" />
            </svg>
            <span className="truncate">{team.contactEmail}</span>
          </a>

          {team.githubUrl ? (
            <a
              href={team.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-slate-700 bg-slate-900/90 px-4 py-2.5 text-sm font-medium text-slate-100 transition hover:border-sky-400/60 hover:bg-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-950"
            >
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                fill="currentColor"
                className="h-4 w-4 shrink-0 text-slate-300"
              >
                <path
                  fillRule="evenodd"
                  d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0 1 12 6.844a9.59 9.59 0 0 1 2.504.337c1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.02 10.02 0 0 0 22 12.017C22 6.484 17.522 2 12 2Z"
                  clipRule="evenodd"
                />
              </svg>
              <span>GitHub</span>
            </a>
          ) : null}
        </div>
      </div>
    </header>
  );
}
