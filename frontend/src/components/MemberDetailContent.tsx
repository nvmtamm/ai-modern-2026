import { useEffect, useState } from "react";
import type { MemberDetail } from "@/contracts/team";

export interface MemberDetailContentProps {
  member: MemberDetail;
}

type DetailTab = "all" | "experience" | "projects" | "skills";

const DETAIL_TABS: ReadonlyArray<{ id: DetailTab; label: string }> = [
  { id: "all", label: "Tổng quan" },
  { id: "experience", label: "Kinh nghiệm" },
  { id: "projects", label: "Dự án" },
  { id: "skills", label: "Kỹ năng" },
];

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  const first = parts.at(0);
  const last = parts.at(-1);
  if (!first) return "?";
  if (!last || parts.length === 1) return first.slice(0, 2).toUpperCase();
  return `${first.charAt(0)}${last.charAt(0)}`.toUpperCase();
}

/** vCard-inspired 2-column detailed profile view used in MemberDetailModal and /members/:id. */
export function MemberDetailContent({ member }: MemberDetailContentProps) {
  const [imgError, setImgError] = useState(false);
  const [activeTab, setActiveTab] = useState<DetailTab>("all");

  useEffect(() => {
    setImgError(false);
    setActiveTab("all");
  }, [member.id, member.avatarUrl]);

  const showFallback = imgError || member.avatarUrl.trim().length === 0;
  const showAbout = activeTab === "all";
  const showExperience = activeTab === "all" || activeTab === "experience";
  const showProjects = activeTab === "all" || activeTab === "projects";
  const showSkills = activeTab === "all" || activeTab === "skills";

  return (
    <div className="flex flex-col gap-6 lg:flex-row lg:items-start">
      {/* vCard Left Sidebar */}
      <aside className="w-full shrink-0 rounded-2xl border border-slate-800 bg-gradient-to-b from-slate-900 to-slate-950 p-5 text-slate-100 shadow-lg lg:w-72">
        <div className="flex flex-col items-center text-center">
          {showFallback ? (
            <div
              role="img"
              aria-label={`Ảnh đại diện mặc định của ${member.name}`}
              className="flex h-24 w-24 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-700 text-2xl font-bold text-white shadow-md ring-2 ring-amber-400/30"
            >
              {getInitials(member.name)}
            </div>
          ) : (
            <img
              src={member.avatarUrl}
              alt={`Ảnh đại diện của ${member.name}`}
              onError={() => setImgError(true)}
              className="h-24 w-24 rounded-2xl bg-slate-800 object-cover ring-2 ring-amber-400/30"
            />
          )}

          <h2 className="mt-4 text-xl font-bold tracking-tight text-white break-words">
            {member.name}
          </h2>
          <span className="mt-2 inline-flex items-center rounded-lg bg-slate-800/90 px-3 py-1 text-xs font-medium text-amber-300 ring-1 ring-inset ring-white/10">
            {member.role} · {member.title}
          </span>
        </div>

        <div className="my-5 h-px bg-slate-800" />

        <ul aria-label="Kênh liên hệ" className="space-y-3.5 text-sm">
          <li className="flex items-center gap-3">
            <span
              aria-hidden="true"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-slate-800/80 text-amber-300 shadow-xs"
            >
              <svg viewBox="0 0 20 20" fill="currentColor" className="h-4 w-4">
                <path d="M3 4a2 2 0 0 0-2 2v1.161l8.441 4.221a1.25 1.25 0 0 0 1.118 0L19 7.162V6a2 2 0 0 0-2-2H3Z" />
                <path d="m19 8.839-7.77 3.885a2.75 2.75 0 0 1-2.46 0L1 8.839V14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V8.839Z" />
              </svg>
            </span>
            <div className="min-w-0">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Email
              </p>
              <a
                href={`mailto:${member.links.email}`}
                className="block truncate font-medium text-slate-100 transition hover:text-amber-300"
              >
                {member.links.email}
              </a>
            </div>
          </li>

          {member.links.github ? (
            <li className="flex items-center gap-3">
              <span
                aria-hidden="true"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-slate-800/80 text-sky-300 shadow-xs"
              >
                <svg viewBox="0 0 24 24" fill="currentColor" className="h-4 w-4">
                  <path
                    fillRule="evenodd"
                    d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0 1 12 6.844a9.59 9.59 0 0 1 2.504.337c1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.02 10.02 0 0 0 22 12.017C22 6.484 17.522 2 12 2Z"
                    clipRule="evenodd"
                  />
                </svg>
              </span>
              <div className="min-w-0">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  GitHub
                </p>
                <a
                  href={member.links.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-medium text-slate-100 transition hover:text-sky-300"
                >
                  <span>Xem hồ sơ GitHub</span>
                  <span aria-hidden="true">↗</span>
                </a>
              </div>
            </li>
          ) : null}

          {member.links.linkedin ? (
            <li className="flex items-center gap-3">
              <span
                aria-hidden="true"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-slate-800/80 text-blue-300 shadow-xs"
              >
                in
              </span>
              <div className="min-w-0">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  LinkedIn
                </p>
                <a
                  href={member.links.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-medium text-slate-100 transition hover:text-blue-300"
                >
                  <span>LinkedIn</span>
                  <span aria-hidden="true">↗</span>
                </a>
              </div>
            </li>
          ) : null}
        </ul>
      </aside>

      {/* vCard Right Main Panel */}
      <div className="min-w-0 flex-1 space-y-6">
        <div
          role="tablist"
          aria-label="Mục thông tin hồ sơ"
          className="flex flex-wrap gap-1.5 rounded-xl border border-slate-200 bg-slate-100/80 p-1"
        >
          {DETAIL_TABS.map((tab) => {
            const isSelected = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => setActiveTab(tab.id)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                  isSelected
                    ? "bg-white text-slate-900 shadow-xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {showAbout ? (
          <section aria-label="Giới thiệu">
            <h3 className="text-base font-bold text-slate-900">Giới thiệu</h3>
            <div className="mt-1.5 h-1 w-9 rounded-full bg-gradient-to-r from-blue-600 to-amber-400" />
            <p className="mt-3 text-sm leading-relaxed text-slate-600 break-words">
              {member.shortBio}
            </p>
          </section>
        ) : null}

        {showExperience ? (
          <section aria-label="Kinh nghiệm">
            <h3 className="text-base font-bold text-slate-900">
              Kinh nghiệm &amp; Vai trò
            </h3>
            <div className="mt-1.5 h-1 w-9 rounded-full bg-gradient-to-r from-blue-600 to-amber-400" />
            <ol className="mt-4 space-y-4 border-l-2 border-slate-200 pl-5">
              {member.experience.map((exp) => (
                <li key={`${exp.company}-${exp.period}`} className="relative">
                  <span
                    aria-hidden="true"
                    className="absolute -left-[27px] top-1.5 h-3 w-3 rounded-full bg-blue-600 ring-4 ring-blue-100"
                  />
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <p className="font-semibold text-slate-900">{exp.position}</p>
                    <span className="rounded-md bg-amber-50 px-2 py-0.5 font-mono text-xs font-semibold text-amber-700 ring-1 ring-inset ring-amber-200">
                      {exp.period}
                    </span>
                  </div>
                  <p className="mt-0.5 text-xs font-semibold text-blue-600">
                    {exp.company}
                  </p>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                    {exp.summary}
                  </p>
                </li>
              ))}
            </ol>
          </section>
        ) : null}

        {showProjects ? (
          <section aria-label="Dự án tiêu biểu">
            <h3 className="text-base font-bold text-slate-900">Dự án tiêu biểu</h3>
            <div className="mt-1.5 h-1 w-9 rounded-full bg-gradient-to-r from-blue-600 to-amber-400" />
            <div className="mt-3 grid grid-cols-1 gap-3">
              {member.featuredProjects.map((project) => (
                <div
                  key={project.name}
                  className="rounded-xl border border-slate-200 bg-slate-50/60 p-4 transition hover:border-blue-300 hover:bg-white hover:shadow-xs"
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <h4 className="font-semibold text-slate-900">{project.name}</h4>
                      <p className="text-xs font-medium text-slate-500">{project.role}</p>
                    </div>
                    {project.url ? (
                      <a
                        href={project.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-blue-600 transition hover:border-blue-300 hover:bg-blue-50"
                      >
                        <span>Repo</span>
                        <span aria-hidden="true">↗</span>
                      </a>
                    ) : null}
                  </div>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">
                    {project.description}
                  </p>
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {project.techStack.map((tech) => (
                      <span
                        key={tech}
                        className="rounded-md bg-blue-50/80 px-2 py-0.5 font-mono text-[11px] font-medium text-blue-700"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </section>
        ) : null}

        {showSkills ? (
          <section aria-label="Kỹ năng chuyên môn">
            <h3 className="text-base font-bold text-slate-900">Kỹ năng nổi bật</h3>
            <div className="mt-1.5 h-1 w-9 rounded-full bg-gradient-to-r from-blue-600 to-amber-400" />
            <ul className="mt-3 flex flex-wrap gap-2">
              {member.skills.map((skill) => (
                <li
                  key={skill}
                  className="rounded-lg bg-slate-100 px-3 py-1 text-xs font-medium text-slate-700 ring-1 ring-inset ring-slate-200"
                >
                  {skill}
                </li>
              ))}
            </ul>
          </section>
        ) : null}
      </div>
    </div>
  );
}
