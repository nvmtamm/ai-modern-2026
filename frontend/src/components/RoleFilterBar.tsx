import { motion } from "framer-motion";
import { ROLE_FILTER_OPTIONS, type RoleFilter } from "@/contracts/team";

export interface RoleFilterBarProps {
  selectedRole: RoleFilter;
  onSelectRole: (role: RoleFilter) => void;
}

/** Light glassmorphic pill filter bar with spring-animated active indicator for All / PM / BA / FE / BE. */
export function RoleFilterBar({ selectedRole, onSelectRole }: RoleFilterBarProps) {
  return (
    <div
      role="group"
      aria-label="Lọc thành viên theo vai trò"
      className="glass-pill inline-flex flex-wrap items-center gap-1.5 rounded-2xl p-1.5"
    >
      {ROLE_FILTER_OPTIONS.map((role) => {
        const isSelected = selectedRole === role;
        return (
          <button
            key={role}
            type="button"
            aria-pressed={isSelected}
            onClick={() => onSelectRole(role)}
            className={`relative inline-flex min-h-10 items-center justify-center rounded-xl px-4 py-2 text-sm font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
              isSelected ? "text-white" : "text-slate-700 hover:text-slate-950"
            }`}
          >
            {isSelected ? (
              <motion.span
                layoutId="active-role-pill"
                transition={{ type: "spring", stiffness: 420, damping: 32 }}
                className="absolute inset-0 rounded-xl bg-gradient-to-r from-blue-600 to-sky-500 shadow-sm shadow-blue-600/25"
              />
            ) : null}
            <span className="relative z-10">{role}</span>
          </button>
        );
      })}
    </div>
  );
}
