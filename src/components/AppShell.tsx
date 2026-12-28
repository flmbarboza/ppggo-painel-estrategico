"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Building2,
  GraduationCap,
  LayoutDashboard,
  Menu,
  Sparkles,
  Users,
  X,
} from "lucide-react";
import { useState } from "react";
import { useAppData, useScores } from "@/context/AppDataContext";

const NAV = [
  { href: "/", label: "Visão executiva", icon: LayoutDashboard },
  { href: "/caae", label: "CAAE", hint: "Autoavaliação e egressos", icon: Users },
  { href: "/capp", label: "CAPP", hint: "Pesquisa e produção", icon: GraduationCap },
  { href: "/cpeci", label: "CPECI", hint: "Infra, planejamento e impacto", icon: Building2 },
  { href: "/detalhes", label: "Detalhes e metadados", hint: "Docentes, produções, discentes", icon: Sparkles },
  { href: "/dados", label: "Gestão de dados", icon: Sparkles },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { state, setState } = useAppData();
  const { score, alertas } = useScores();
  const [open, setOpen] = useState(false);
  const criticos = alertas.filter((a) => a.nivel === "vermelho").length;

  return (
    <div className="min-h-screen lg:grid lg:grid-cols-[280px_1fr]">
      <aside
        className={`fixed inset-y-0 left-0 z-40 w-[280px] bg-[#0b3d2e] text-white transition-transform lg:static lg:translate-x-0 ${open ? "translate-x-0" : "-translate-x-full"}`}
      >
        <div className="flex h-full flex-col">
          <div className="border-b border-white/10 px-5 py-6">
            <p className="text-[11px] tracking-[0.18em] text-[#d4b45a] uppercase">
              CAPES Área 27 · {state.config.ciclo}
            </p>
            <h1 className="mt-2 text-lg font-semibold leading-tight">Painel Estratégico</h1>
            <p className="mt-1 text-sm text-white/70">{state.config.instituicao}</p>
          </div>
          <nav className="flex-1 space-y-1 p-3">
            {NAV.map((item) => {
              const active = pathname === item.href;
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setOpen(false)}
                  className={`flex items-start gap-3 rounded-xl px-3 py-3 text-sm transition ${active ? "bg-white/15 text-white" : "text-white/75 hover:bg-white/10 hover:text-white"}`}
                >
                  <Icon className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>
                    <span className="block font-medium">{item.label}</span>
                    {item.hint ? <span className="block text-xs text-white/50">{item.hint}</span> : null}
                  </span>
                </Link>
              );
            })}
          </nav>
          <div className="m-3 rounded-2xl bg-white/10 p-4">
            <p className="text-xs text-white/60">Nota simulada do PPG (gestão interna)</p>
            <p className="mt-1 text-3xl font-semibold text-[#d4b45a]">{score.notaEstimada}</p>
            <p className="text-sm text-white/80">{score.conceito}</p>
            <p className="mt-2 text-xs text-white/50">
              {criticos} alerta(s) vermelho(s) · {score.geral.toFixed(0)}% das metas internas
            </p>
          </div>
        </div>
      </aside>
      {open ? (
        <button
          className="fixed inset-0 z-30 bg-black/40 lg:hidden"
          aria-label="Fechar menu"
          onClick={() => setOpen(false)}
        />
      ) : null}
      <div className="min-w-0">
        <header className="sticky top-0 z-20 flex items-center justify-between border-b border-[#d7e3dc] bg-[#f3f6f4]/90 px-4 py-3 backdrop-blur lg:px-8">
          <button
            className="rounded-lg p-2 text-[#0b3d2e] lg:hidden"
            onClick={() => setOpen(true)}
            aria-label="Abrir menu"
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
          <div>
            <p className="text-sm font-medium text-[#0b3d2e]">{state.config.nome}</p>
            <p className="text-xs text-[#4d6b5e]">Ficha de Avaliação · Quesitos 1, 2 e 3</p>
          </div>
          <div className="hidden items-center gap-2 sm:flex">
            <span className="rounded-full bg-[#0b3d2e] px-3 py-1 text-xs text-white">
              NDP {state.docentes.filter((d) => d.categoria === "permanente").length}
            </span>
            <span className="rounded-full bg-white px-3 py-1 text-xs text-[#0b3d2e] ring-1 ring-[#d7e3dc]">
              mestrado profissional
            </span>
            <button
              type="button"
              onClick={() =>
                setState((s) => ({
                  ...s,
                  config: { ...s.config, cenarioDoutorado: !s.config.cenarioDoutorado },
                }))
              }
              className={`rounded-full px-3 py-1 text-xs ring-1 ring-[#d7e3dc] ${
                state.config.cenarioDoutorado
                  ? "bg-[#c9a227] text-white"
                  : "bg-white text-[#0b3d2e]"
              }`}
              title="Simula as exigências do doutorado proposto (APCN) sem alterar a avaliação vigente"
            >
              Cenário doutorado {state.config.cenarioDoutorado ? "ligado" : "desligado"}
            </button>
          </div>
        </header>
        <main className="px-4 py-6 lg:px-8 lg:py-8">{children}</main>
      </div>
    </div>
  );
}
