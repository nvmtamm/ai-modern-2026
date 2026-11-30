import type { RoleFilter } from "@/contracts/team";

/** Placeholder skeleton matching the Hero layout while team overview is pending. */
export function HeroLoadingSkeleton() {
  return (
    <div
      aria-hidden="true"
      className="border-b border-slate-800 bg-slate-950 px-4 py-14 sm:px-6 sm:py-20 lg:px-8 lg:py-24"
    >
      <div className="mx-auto max-w-7xl animate-pulse space-y-5">
        <div className="h-7 w-56 rounded-full bg-slate-800" />
        <div className="h-11 w-full max-w-xl rounded-lg bg-slate-800" />
        <div className="h-6 w-full max-w-2xl rounded bg-slate-800/80" />
        <div className="space-y-2.5 pt-1">
          <div className="h-4 w-full max-w-3xl rounded bg-slate-900" />
          <div className="h-4 w-5/6 max-w-2xl rounded bg-slate-900" />
        </div>
        <div className="flex flex-wrap gap-3 pt-4">
          <div className="h-11 w-40 rounded-xl bg-blue-900/60" />
          <div className="h-11 w-48 rounded-xl bg-slate-800" />
          <div className="h-11 w-28 rounded-xl bg-slate-800" />
        </div>
      </div>
    </div>
  );
}

/** 4-card grid skeleton preserving desktop/mobile geometry during API loading. */
export function TeamLoadingSkeleton() {
  return (
    <div
      data-testid="team-loading-skeleton"
      role="status"
      aria-live="polite"
      aria-busy="true"
      aria-label="Đang tải danh sách thành viên"
    >
      <span className="sr-only">Đang tải thông tin đội ngũ...</span>
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
        {[0, 1, 2, 3].map((slot) => (
          <div
            key={slot}
            className="flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
          >
            <div className="flex animate-pulse items-start gap-3.5">
              <div className="h-16 w-16 shrink-0 rounded-2xl bg-slate-200" />
              <div className="flex-1 space-y-2.5 pt-1">
                <div className="h-5 w-12 rounded-full bg-slate-200" />
                <div className="h-5 w-3/4 rounded bg-slate-200" />
                <div className="h-4 w-5/6 rounded bg-slate-100" />
              </div>
            </div>
            <div className="mt-5 animate-pulse space-y-2">
              <div className="h-3.5 w-full rounded bg-slate-100" />
              <div className="h-3.5 w-11/12 rounded bg-slate-100" />
              <div className="h-3.5 w-2/3 rounded bg-slate-100" />
            </div>
            <div className="mt-5 flex animate-pulse flex-wrap gap-2">
              <div className="h-6 w-16 rounded-lg bg-slate-100" />
              <div className="h-6 w-20 rounded-lg bg-slate-100" />
              <div className="h-6 w-14 rounded-lg bg-slate-100" />
            </div>
            <div className="mt-6 h-11 w-full animate-pulse rounded-xl bg-slate-200" />
          </div>
        ))}
      </div>
    </div>
  );
}

export interface TeamEmptyStateProps {
  selectedRole?: RoleFilter;
  onResetFilter?: () => void;
}

/** Friendly empty state when a role filter returns zero members. */
export function TeamEmptyState({ selectedRole, onResetFilter }: TeamEmptyStateProps) {
  const hasSpecificRole = selectedRole !== undefined && selectedRole !== "All";

  return (
    <div
      data-testid="team-empty-state"
      className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center shadow-sm"
    >
      <div
        aria-hidden="true"
        className="flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-500"
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} className="h-6 w-6">
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M15.75 6a3.75 3.75 0 1 1-7.5 0 3.75 3.75 0 0 1 7.5 0ZM4.501 20.118a7.5 7.5 0 0 1 14.998 0A17.933 17.933 0 0 1 12 21.75c-2.676 0-5.216-.584-7.499-1.632Z"
          />
        </svg>
      </div>
      <h3 className="mt-4 text-lg font-semibold text-slate-900">
        Không tìm thấy thành viên phù hợp
      </h3>
      <p className="mt-2 max-w-md text-sm leading-relaxed text-slate-600">
        {hasSpecificRole
          ? `Hiện chưa có thành viên nào thuộc vai trò ${selectedRole}. Bạn có thể chọn lại "All" để xem đầy đủ đội ngũ.`
          : "Danh sách thành viên hiện đang trống."}
      </p>
      {hasSpecificRole && onResetFilter ? (
        <button
          type="button"
          onClick={onResetFilter}
          className="mt-6 inline-flex min-h-11 items-center justify-center rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
        >
          Xem tất cả thành viên
        </button>
      ) : null}
    </div>
  );
}

export interface TeamErrorStateProps {
  message?: string;
  onRetry: () => void;
}

/** Accessible error alert banner with Retry recovery action. */
export function TeamErrorState({ message, onRetry }: TeamErrorStateProps) {
  return (
    <div
      data-testid="team-error-state"
      role="alert"
      className="flex flex-col items-start justify-between gap-4 rounded-2xl border border-rose-200 bg-rose-50/90 p-6 text-rose-950 shadow-sm sm:flex-row sm:items-center"
    >
      <div className="flex items-start gap-3.5">
        <div
          aria-hidden="true"
          className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-rose-100 text-rose-700"
        >
          <svg viewBox="0 0 20 20" fill="currentColor" className="h-5 w-5">
            <path
              fillRule="evenodd"
              d="M18 10a8 8 0 1 1-16 0 8 8 0 0 1 16 0Zm-8-5a.75.75 0 0 1 .75.75v4.5a.75.75 0 0 1-1.5 0v-4.5A.75.75 0 0 1 10 5Zm0 10a1 1 0 1 0 0-2 1 1 0 0 0 0 2Z"
              clipRule="evenodd"
            />
          </svg>
        </div>
        <div className="min-w-0">
          <h3 className="text-base font-bold text-rose-950">
            Không thể tải dữ liệu từ máy chủ
          </h3>
          <p className="mt-1 text-sm leading-relaxed text-rose-800 break-words">
            {message && message.trim().length > 0
              ? message
              : "Đã xảy ra sự cố kết nối khi tải thông tin đội ngũ. Vui lòng thử lại."}
          </p>
        </div>
      </div>

      <button
        type="button"
        onClick={onRetry}
        className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-xl bg-rose-700 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-rose-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-700 focus-visible:ring-offset-2"
      >
        Thử lại
      </button>
    </div>
  );
}
