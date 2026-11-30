import { AlertTriangle, RotateCcw, Users } from "lucide-react";
import type { RoleFilter } from "@/contracts/team";

/** Glassmorphic skeleton placeholder shown while Team overview loads. */
export function HeroLoadingSkeleton() {
  return (
    <div
      data-testid="hero-loading-skeleton"
      aria-label="Đang tải thông tin team"
      className="border-b border-white/10 bg-[#060b18]"
    >
      <div className="mx-auto max-w-7xl animate-pulse px-4 py-16 sm:px-6 lg:px-8">
        <div className="h-6 w-52 rounded-full bg-white/10" />
        <div className="mt-5 h-11 w-full max-w-lg rounded-xl bg-white/10" />
        <div className="mt-4 h-6 w-full max-w-md rounded-lg bg-white/10" />
        <div className="mt-6 h-20 w-full max-w-2xl rounded-xl bg-white/5" />
      </div>
    </div>
  );
}

/** 4-card glassmorphic skeleton grid keeping layout stable during member fetch. */
export function TeamLoadingSkeleton() {
  return (
    <div
      data-testid="team-loading-skeleton"
      aria-label="Đang tải danh sách thành viên"
      className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4"
    >
      {[0, 1, 2, 3].map((slot) => (
        <div
          key={slot}
          className="glass-card animate-pulse rounded-2xl p-5"
        >
          <div className="flex items-start gap-3.5">
            <div className="h-16 w-16 shrink-0 rounded-2xl bg-white/10" />
            <div className="flex-1 space-y-2">
              <div className="h-5 w-12 rounded-full bg-white/10" />
              <div className="h-5 w-32 rounded bg-white/10" />
              <div className="h-4 w-24 rounded bg-white/10" />
            </div>
          </div>
          <div className="mt-5 space-y-2">
            <div className="h-3.5 w-full rounded bg-white/5" />
            <div className="h-3.5 w-5/6 rounded bg-white/5" />
          </div>
          <div className="mt-6 h-11 w-full rounded-xl bg-white/10" />
        </div>
      ))}
    </div>
  );
}

export interface TeamEmptyStateProps {
  selectedRole: RoleFilter;
  onResetFilter: () => void;
}

/** Friendly empty state when a role filter returns no members. */
export function TeamEmptyState({
  selectedRole,
  onResetFilter,
}: TeamEmptyStateProps) {
  return (
    <div
      data-testid="team-empty-state"
      className="glass-panel rounded-2xl px-6 py-12 text-center"
    >
      <Users aria-hidden="true" className="mx-auto h-9 w-9 text-slate-400" />
      <h3 className="mt-3 text-base font-semibold text-white">
        Không tìm thấy thành viên nào
      </h3>
      <p className="mt-1.5 text-sm text-slate-300">
        Hiện chưa có hồ sơ phù hợp với bộ lọc vai trò{" "}
        <span className="font-semibold text-sky-300">{selectedRole}</span>.
      </p>
      {selectedRole !== "All" ? (
        <button
          type="button"
          onClick={onResetFilter}
          className="mt-5 inline-flex min-h-10 items-center justify-center rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-blue-500"
        >
          Xem tất cả thành viên
        </button>
      ) : null}
    </div>
  );
}

export interface TeamErrorStateProps {
  message: string;
  onRetry: () => void;
}

/** Friendly non-crashing error alert with Retry action. */
export function TeamErrorState({ message, onRetry }: TeamErrorStateProps) {
  return (
    <div
      role="alert"
      data-testid="team-error-state"
      className="glass-panel rounded-2xl border-rose-400/30 bg-rose-950/35 px-6 py-8 text-center"
    >
      <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-full bg-rose-500/20 text-rose-300">
        <AlertTriangle aria-hidden="true" className="h-5 w-5" />
      </div>
      <h3 className="mt-3 text-base font-semibold text-white">
        Không thể tải dữ liệu từ máy chủ
      </h3>
      <p className="mt-1.5 text-sm text-rose-200 break-words">{message}</p>
      <button
        type="button"
        onClick={onRetry}
        className="mt-5 inline-flex min-h-10 items-center justify-center gap-2 rounded-xl bg-rose-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-rose-500"
      >
        <RotateCcw aria-hidden="true" className="h-4 w-4" />
        <span>Thử lại</span>
      </button>
    </div>
  );
}
