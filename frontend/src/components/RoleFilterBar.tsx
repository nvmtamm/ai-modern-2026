import { ROLE_FILTER_OPTIONS, type RoleFilter } from "@/contracts/team";

export interface RoleFilterBarProps {
  selectedRole: RoleFilter;
  onSelectRole: (role: RoleFilter) => void;
}

/** Accessible pill filter bar for All / PM / BA / FE / BE role filtering. */
export function RoleFilterBar({ selectedRole, onSelectRole }: RoleFilterBarProps) {
  return (
    <div
      role="group"
      aria-label="Lọc thành viên theo vai trò"
      className="flex flex-wrap items-center gap-2"
    >
      {ROLE_FILTER_OPTIONS.map((role) => {
        const isSelected = selectedRole === role;
        return (
          <button
            key={role}
            type="button"
            aria-pressed={isSelected}
            onClick={() => onSelectRole(role)}
            className={`inline-flex min-h-10 items-center justify-center rounded-full px-4 py-2 text-sm font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2 ${
              isSelected
                ? "bg-blue-600 text-white shadow-sm shadow-blue-600/25 ring-1 ring-blue-600"
                : "bg-white text-slate-700 ring-1 ring-slate-200 hover:bg-slate-100 hover:text-slate-900"
            }`}
          >
            {role}
          </button>
        );
      })}
    </div>
  );
}
