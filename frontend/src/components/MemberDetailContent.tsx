import { motion } from "framer-motion";
import { ExternalLink, GitBranch, Mail } from "lucide-react";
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

/** Light glassmorphic vCard 2-column detailed profile view used in MemberDetailModal and /members/:id. */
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
      {/* vCard Light Glass Sidebar */}
      <aside className="glass-panel w-full shrink-0 rounded-2xl bg-gradient-to-b from-sky-50/80 to-white/80 p-5 text-slate-900 lg:w-72">
        <div className="flex flex-col items-center text-center">
          {showFallback ? (
            <div
              role="img"
              aria-label={`Ảnh đại diện mặc định của ${member.name}`}
              className="flex h-24 w-24 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-700 text-2xl font-bold text-white shadow-md ring-2 ring-blue-200"
            >
              {getInitials(member.name)}
            </div>
          ) : (
            <img
              src={member.avatarUrl}
              alt={`Ảnh đại diện của ${member.name}`}
              onError={() => setImgError(true)}
              className="h-24 w-24 rounded-2xl bg-slate-100 object-cover ring-2 ring-blue-200"
            />
          )}

          <h2 className="mt-4 text-xl font-bold tracking-tight text-slate-950 break-words">
            {member.name}
          </h2>
          <span className="mt-2 inline-flex items-center rounded-lg border border-blue-200 bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
            {member.role} · {member.title}
          </span>
        </div>

        <div className="my-5 h-px bg-slate-200/80" />

        <ul aria-label="Kênh liên hệ" className="space-y-3.5 text-sm">
          <li className="flex items-center gap-3">
            <span
              aria-hidden="true"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-blue-100 bg-white text-blue-600 shadow-xs"
            >
              <Mail className="h-4 w-4" />
            </span>
            <div className="min-w-0">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                Email
              </p>
              <a
                href={`mailto:${member.links.email}`}
                className="block truncate font-semibold text-slate-800 transition hover:text-blue-600"
              >
                {member.links.email}
              </a>
            </div>
          </li>

          {member.links.github ? (
            <li className="flex items-center gap-3">
              <span
                aria-hidden="true"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-blue-100 bg-white text-blue-600 shadow-xs"
              >
                <GitBranch className="h-4 w-4" />
              </span>
              <div className="min-w-0">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  GitHub
                </p>
                <a
                  href={member.links.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-semibold text-slate-800 transition hover:text-blue-600"
                >
                  <span>Xem hồ sơ GitHub</span>
                  <ExternalLink aria-hidden="true" className="h-3.5 w-3.5" />
                </a>
              </div>
            </li>
          ) : null}

          {member.links.linkedin ? (
            <li className="flex items-center gap-3">
              <span
                aria-hidden="true"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-blue-100 bg-white text-blue-600 shadow-xs"
              >
                in
              </span>
              <div className="min-w-0">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  LinkedIn
                </p>
                <a
                  href={member.links.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-semibold text-slate-800 transition hover:text-blue-600"
                >
                  <span>LinkedIn</span>
                  <ExternalLink aria-hidden="true" className="h-3.5 w-3.5" />
                </a>
              </div>
            </li>
          ) : null}
        </ul>
      </aside>

      {/* vCard Right Main Panel */}
      <div className="min-w-0 flex-1 space-y-6 text-slate-800">
        <div
          role="tablist"
          aria-label="Mục thông tin hồ sơ"
          className="glass-pill inline-flex flex-wrap gap-1 rounded-xl p-1"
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
                className={`relative rounded-lg px-3.5 py-1.5 text-xs font-semibold transition ${
                  isSelected ? "text-white" : "text-slate-600 hover:text-slate-950"
                }`}
              >
                {isSelected ? (
                  <motion.span
                    layoutId="vcard-tab-pill"
                    transition={{ type: "spring", stiffness: 420, damping: 32 }}
                    className="absolute inset-0 rounded-lg bg-blue-600 shadow-xs"
                  />
                ) : null}
                <span className="relative z-10">{tab.label}</span>
              </button>
            );
          })}
        </div>

        {showAbout ? (
          <section aria-label="Giới thiệu">
            <h3 className="text-base font-bold text-slate-950">Giới thiệu</h3>
            <div className="mt-1.5 h-1 w-9 rounded-full bg-gradient-to-r from-blue-600 to-sky-400" />
            <p className="mt-3 text-sm leading-relaxed text-slate-600 break-words">
              {member.shortBio}
            </p>
          </section>
        ) : null}

        {showExperience ? (
          <section aria-label="Kinh nghiệm">
            <h3 className="text-base font-bold text-slate-950">
              Kinh nghiệm &amp; Vai trò
            </h3>
            <div className="mt-1.5 h-1 w-9 rounded-full bg-gradient-to-r from-blue-600 to-sky-400" />
            <ol className="mt-4 space-y-4 border-l-2 border-slate-200 pl-5">
              {member.experience.map((exp) => (
                <li key={`${exp.company}-${exp.period}`} className="relative">
                  <span
                    aria-hidden="true"
                    className="absolute -left-[27px] top-1.5 h-3 w-3 rounded-full bg-blue-600 ring-4 ring-blue-100"
                  />
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <p className="font-semibold text-slate-900">{exp.position}</p>
                    <span className="rounded-md border border-blue-200 bg-blue-50 px-2 py-0.5 font-mono text-xs font-semibold text-blue-700">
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
            <h3 className="text-base font-bold text-slate-950">Dự án tiêu biểu</h3>
            <div className="mt-1.5 h-1 w-9 rounded-full bg-gradient-to-r from-blue-600 to-sky-400" />
            <div className="mt-3 grid grid-cols-1 gap-3">
              {member.featuredProjects.map((project) => (
                <div
                  key={project.name}
                  className="glass-panel rounded-xl p-4 transition hover:border-blue-300"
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
                        <ExternalLink aria-hidden="true" className="h-3 w-3" />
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
                        className="rounded-md border border-blue-100 bg-blue-50/80 px-2 py-0.5 font-mono text-[11px] font-medium text-blue-700"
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
            <h3 className="text-base font-bold text-slate-950">Kỹ năng nổi bật</h3>
            <div className="mt-1.5 h-1 w-9 rounded-full bg-gradient-to-r from-blue-600 to-sky-400" />
            <ul className="mt-3 flex flex-wrap gap-2">
              {member.skills.map((skill) => (
                <li
                  key={skill}
                  className="rounded-lg border border-slate-200 bg-white px-3 py-1 text-xs font-medium text-slate-700"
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
