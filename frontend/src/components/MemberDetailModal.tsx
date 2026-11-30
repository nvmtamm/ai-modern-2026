import { motion } from "framer-motion";
import { X } from "lucide-react";
import { useEffect, useState } from "react";
import { MemberDetailContent } from "@/components/MemberDetailContent";
import type { MemberDetail } from "@/contracts/team";
import { TeamApiError, type TeamApiClient } from "@/lib/teamClient";

export interface MemberDetailModalProps {
  memberId: string;
  client: TeamApiClient;
  onClose: () => void;
}

/** Accessible frosted-glass modal displaying live member details from GET /api/members/:id. */
export function MemberDetailModal({
  memberId,
  client,
  onClose,
}: MemberDetailModalProps) {
  const [member, setMember] = useState<MemberDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<{ isNotFound: boolean; message: string } | null>(null);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);
    setMember(null);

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
          const message = isNotFound
            ? "Không tìm thấy thành viên này trong hệ thống."
            : err instanceof Error && err.message
              ? err.message
              : "Không thể tải hồ sơ chi tiết thành viên.";
          setError({ isNotFound, message });
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [client, memberId]);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-md"
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <motion.div
        role="dialog"
        aria-modal="true"
        aria-label={member ? `Hồ sơ chi tiết của ${member.name}` : "Hồ sơ chi tiết thành viên"}
        initial={{ opacity: 0, scale: 0.96, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.96, y: 12 }}
        transition={{ type: "spring", stiffness: 360, damping: 28 }}
        className="glass-modal relative max-h-[90vh] w-full max-w-4xl overflow-y-auto rounded-2xl p-6 text-slate-100"
      >
        <div className="mb-5 flex items-center justify-between gap-4 border-b border-white/10 pb-3">
          <span className="font-mono text-xs font-semibold uppercase tracking-wider text-sky-300">
            Member Profile
          </span>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng hồ sơ chi tiết"
            className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-white/15 bg-white/10 text-slate-200 transition hover:bg-white/20 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
          >
            <X aria-hidden="true" className="h-4 w-4" />
          </button>
        </div>

        {loading ? (
          <div className="animate-pulse space-y-4" aria-label="Đang tải hồ sơ">
            <div className="flex items-center gap-4">
              <div className="h-20 w-20 rounded-2xl bg-white/10" />
              <div className="flex-1 space-y-2">
                <div className="h-4 w-16 rounded bg-white/10" />
                <div className="h-6 w-48 rounded bg-white/10" />
                <div className="h-4 w-64 rounded bg-white/10" />
              </div>
            </div>
            <div className="h-28 rounded-xl bg-white/5" />
            <div className="h-32 rounded-xl bg-white/5" />
          </div>
        ) : error ? (
          <div role="alert" className="rounded-xl border border-rose-400/30 bg-rose-950/40 p-6 text-center">
            <p className="text-base font-semibold text-rose-100">{error.message}</p>
            <button
              type="button"
              onClick={onClose}
              className="mt-4 inline-flex min-h-10 items-center rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-blue-500"
            >
              Đóng
            </button>
          </div>
        ) : member ? (
          <MemberDetailContent member={member} />
        ) : null}
      </motion.div>
    </motion.div>
  );
}
