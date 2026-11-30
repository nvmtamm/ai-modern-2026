import { useEffect, useState } from "react";
import type { MemberDetail } from "@/contracts/team";

export interface MemberDetailContentProps {
  member: MemberDetail;
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  const first = parts.at(0);
  const last = parts.at(-1);
  if (!first) return "?";
  if (!last || parts.length === 1) return first.slice(0, 2).toUpperCase();
  return `${first.charAt(0)}${last.charAt(0)}`.toUpperCase();
}

/** Shared detailed profile view rendered inside both MemberDetailModal and /members/:id page. */
export function MemberDetailContent({ member }: MemberDetailContentProps) {
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    setImgError(false);
  }, [member.avatarUrl]);

  const showFallback = imgError || member.avatarUrl.trim().length === 0;

  return (
    <div className="space-y-7">
      <div className="flex flex-col gap-4 border-b border-slate-200 pb-6 sm:flex-row sm:items-start">
        {showFallback ? (
          <div
            role="img"
            aria-label={`Ảnh đại diện mặc định của ${member.name}`}
            className="flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-slate-800 to-blue-700 text-xl font-bold text-white shadow-sm"
          >
            {getInitials(member.name)}
          </div>
        ) : (
          <img
            src={member.avatarUrl}
            alt={`Ảnh đại diện của ${member.name}`}
            onError={() => setImgError(true)}
            className="h-20 w-20 shrink-0 rounded-2xl bg-slate-100 object-cover ring-1 ring-slate-200"
          />
        )}

        <div className="min-w-0 flex-1">
          <span className="inline-flex items-center rounded-full bg-blue-50 px-3 py-0.5 text-xs font-bold tracking-wide text-blue-700 ring-1 ring-inset ring-blue-200">
            {member.role}
          </span>
          <h2 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 break-words">
            {member.name}
          </h2>
          <p className="mt-0.5 text-sm font-medium text-slate-600 break-words">
            {member.title}
          </p>
          <p className="mt-3 text-sm leading-relaxed text-slate-600 break-words">
            {member.shortBio}
          </p>
        </div>
      </div>

      <section aria-label="Kỹ năng chuyên môn">
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
          Kỹ năng nổi bật
        </h3>
        <ul className="mt-2.5 flex flex-wrap gap-2">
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

      <section aria-label="Kinh nghiệm">
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
          Kinh nghiệm &amp; Vai trò
        </h3>
        <div className="mt-3 space-y-3">
          {member.experience.map((exp) => (
            <div
              key={`${exp.company}-${exp.period}`}
              className="rounded-xl border border-slate-200 bg-slate-50/70 p-4"
            >
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <p className="font-semibold text-slate-900">{exp.position}</p>
                <span className="font-mono text-xs font-medium text-slate-500">
                  {exp.period}
                </span>
              </div>
              <p className="mt-0.5 text-xs font-semibold text-blue-600">
                {exp.company}
              </p>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                {exp.summary}
              </p>
            </div>
          ))}
        </div>
      </section>

      <section aria-label="Dự án tiêu biểu">
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
          Dự án tiêu biểu
        </h3>
        <div className="mt-3 grid grid-cols-1 gap-3">
          {member.featuredProjects.map((project) => (
            <div
              key={project.name}
              className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs"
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
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-semibold text-blue-600 transition hover:border-blue-300 hover:bg-blue-50"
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
                    className="rounded-md bg-blue-50/70 px-2 py-0.5 font-mono text-[11px] font-medium text-blue-700"
                  >
                    {tech}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      <section
        aria-label="Kênh liên hệ"
        className="rounded-xl border border-slate-200 bg-slate-900 p-4 text-white"
      >
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
          Liên hệ hợp tác
        </h3>
        <div className="mt-3 flex flex-wrap items-center gap-3">
          <a
            href={`mailto:${member.links.email}`}
            className="inline-flex min-h-10 items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-blue-500"
          >
            <span>Email: {member.links.email}</span>
          </a>
          {member.links.github ? (
            <a
              href={member.links.github}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-slate-700 bg-slate-800 px-4 py-2 text-sm font-medium text-slate-100 transition hover:border-slate-500 hover:bg-slate-700"
            >
              <span>GitHub</span>
              <span aria-hidden="true">↗</span>
            </a>
          ) : null}
          {member.links.linkedin ? (
            <a
              href={member.links.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-slate-700 bg-slate-800 px-4 py-2 text-sm font-medium text-slate-100 transition hover:border-slate-500 hover:bg-slate-700"
            >
              <span>LinkedIn</span>
              <span aria-hidden="true">↗</span>
            </a>
          ) : null}
        </div>
      </section>
    </div>
  );
}
