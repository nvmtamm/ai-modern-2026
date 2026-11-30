import { ArrowLeft } from "lucide-react";
import { useEffect, useState } from "react";
import { MemberDetailContent } from "@/components/MemberDetailContent";
import type { MemberDetail } from "@/contracts/team";
import { TeamApiError, type TeamApiClient } from "@/lib/teamClient";

export interface MemberDetailPageProps {
  memberId: string;
  client: TeamApiClient;
  onNavigateHome?: () => void;
}

/** Standalone /members/:id page view matching the dark glassmorphic studio aesthetic. */
export function MemberDetailPage({
  memberId,
  client,
  onNavigateHome,
}: MemberDetailPageProps) {
  const [member, setMember] = useState<MemberDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setErrorMessage(null);

    client
      .getMemberById(memberId)
      .then((detail) => {
        if (!cancelled) {
          setMember(detail);
          setLoading(false);
        }
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          const isNotFound = err instanceof TeamApiError && err.status === 404;
          setErrorMessage(
            isNotFound
              ? "Không tìm thấy thành viên theo đường dẫn này."
              : err instanceof Error && err.message
                ? err.message
                : "Không thể tải hồ sơ thành viên.",
          );
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [client, memberId]);

  return (
    <div className="min-h-screen bg-[#060b18] px-4 py-10 text-slate-100 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-4xl">
        <a
          href="/"
          onClick={(event) => {
            if (onNavigateHome) {
              event.preventDefault();
              onNavigateHome();
            }
          }}
          className="glass-pill inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold text-slate-200 transition hover:border-sky-400/50 hover:text-white"
        >
          <ArrowLeft aria-hidden="true" className="h-4 w-4" />
          <span>Quay lại danh sách Team</span>
        </a>

        <div className="glass-modal mt-6 rounded-2xl p-6 sm:p-8">
          {loading ? (
            <div className="animate-pulse space-y-4">
              <div className="h-20 w-20 rounded-2xl bg-white/10" />
              <div className="h-6 w-56 rounded bg-white/10" />
              <div className="h-32 rounded-xl bg-white/5" />
            </div>
          ) : errorMessage ? (
            <div role="alert" className="rounded-xl border border-rose-400/30 bg-rose-950/40 p-6 text-center">
              <h1 className="text-lg font-bold text-rose-100">{errorMessage}</h1>
              <a
                href="/"
                className="mt-4 inline-flex min-h-10 items-center rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-blue-500"
              >
                Về trang chủ
              </a>
            </div>
          ) : member ? (
            <MemberDetailContent member={member} />
          ) : null}
        </div>
      </div>
    </div>
  );
}
