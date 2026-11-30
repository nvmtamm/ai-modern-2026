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

/** Standalone /members/:id page view matching the bright light glassmorphic aesthetic. */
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
    <div className="min-h-screen bg-[#f4f7fb] px-4 py-10 text-slate-900 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-4xl">
        <a
          href="/"
          onClick={(event) => {
            if (onNavigateHome) {
              event.preventDefault();
              onNavigateHome();
            }
          }}
          className="glass-pill inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold text-slate-700 transition hover:border-blue-300 hover:text-blue-600"
        >
          <ArrowLeft aria-hidden="true" className="h-4 w-4" />
          <span>Quay lại danh sách Team</span>
        </a>

        <div className="glass-modal mt-6 rounded-2xl p-6 sm:p-8">
          {loading ? (
            <div className="animate-pulse space-y-4">
              <div className="h-20 w-20 rounded-2xl bg-slate-200" />
              <div className="h-6 w-56 rounded bg-slate-200" />
              <div className="h-32 rounded-xl bg-slate-100" />
            </div>
          ) : errorMessage ? (
            <div role="alert" className="rounded-xl border border-rose-200 bg-rose-50 p-6 text-center">
              <h1 className="text-lg font-bold text-rose-900">{errorMessage}</h1>
              <a
                href="/"
                className="mt-4 inline-flex min-h-10 items-center rounded-xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white transition hover:bg-blue-600"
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
