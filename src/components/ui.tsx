import type { FarolNivel } from "@/lib/types";

export function Card({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <section className={`rounded-2xl border border-[#d7e3dc] bg-white p-5 shadow-sm ${className}`}>
      {children}
    </section>
  );
}

export function Farol({ nivel }: { nivel: FarolNivel }) {
  const color =
    nivel === "verde" ? "bg-emerald-500" : nivel === "amarelo" ? "bg-amber-400" : "bg-red-500";
  return <span className={`inline-block h-2.5 w-2.5 rounded-full ${color}`} />;
}

export function Badge({
  children,
  tone = "neutral",
}: {
  children: React.ReactNode;
  tone?: "neutral" | "green" | "yellow" | "red" | "gold";
}) {
  const map = {
    neutral: "bg-[#eef4f0] text-[#345445]",
    green: "bg-emerald-50 text-emerald-800",
    yellow: "bg-amber-50 text-amber-800",
    red: "bg-red-50 text-red-800",
    gold: "bg-[#f7efd6] text-[#7a5c12]",
  };
  return (
    <span className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${map[tone]}`}>
      {children}
    </span>
  );
}

export function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block text-sm">
      <span className="mb-1 block text-[#4d6b5e]">{label}</span>
      {children}
    </label>
  );
}

export const inputCls =
  "w-full rounded-xl border border-[#d7e3dc] bg-[#f8fbf9] px-3 py-2 text-sm outline-none ring-[#0b3d2e] focus:ring-2";

export function Button({
  children,
  onClick,
  type = "button",
  variant = "primary",
}: {
  children: React.ReactNode;
  onClick?: () => void;
  type?: "button" | "submit";
  variant?: "primary" | "ghost" | "danger";
}) {
  const cls =
    variant === "primary"
      ? "bg-[#0b3d2e] text-white hover:bg-[#0e4d3a]"
      : variant === "danger"
        ? "bg-red-600 text-white hover:bg-red-700"
        : "bg-white text-[#0b3d2e] ring-1 ring-[#d7e3dc] hover:bg-[#eef4f0]";
  return (
    <button type={type} onClick={onClick} className={`rounded-xl px-3.5 py-2 text-sm font-medium ${cls}`}>
      {children}
    </button>
  );
}
