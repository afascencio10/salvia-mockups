import { useState } from "react";

export default function Collapsible({ title, icon, badge, defaultOpen = true, variant = "section", children }) {
  const [abierto, setAbierto] = useState(defaultOpen);
  const isCard = variant === "card";

  return (
    <div className={isCard ? "bg-gray-50 rounded-lg" : "bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden"}>
      <button
        type="button"
        onClick={() => setAbierto((v) => !v)}
        className={`w-full flex items-center justify-between gap-3 text-left transition-colors ${
          isCard ? "px-3 py-2 hover:bg-gray-100 rounded-lg" : "px-5 py-4 hover:bg-gray-50"
        }`}
      >
        <span className={`flex items-center gap-2 ${isCard ? "text-xs font-semibold text-gray-500 uppercase tracking-wider" : "text-base font-bold text-gray-900"}`}>
          {icon && <span className={isCard ? "text-sm" : "text-lg"}>{icon}</span>}
          {title}
          {badge != null && (
            <span className="text-xs px-2 py-0.5 rounded-full bg-violet-100 text-violet-700 font-semibold normal-case tracking-normal">
              {badge}
            </span>
          )}
        </span>
        <span className={`text-gray-400 transition-transform flex-shrink-0 ${abierto ? "rotate-180" : ""}`}>▾</span>
      </button>
      {abierto && (
        <div className={isCard ? "px-3 pb-3 pt-1" : "px-5 pb-5 pt-1 border-t border-gray-100"}>
          {children}
        </div>
      )}
    </div>
  );
}
