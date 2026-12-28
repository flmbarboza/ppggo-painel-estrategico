"use client";

import {
  Cell,
  Pie,
  PieChart,
  PolarAngleAxis,
  PolarGrid,
  Radar,
  RadarChart,
  ResponsiveContainer,
  Tooltip,
} from "recharts";
import { useScores } from "@/context/AppDataContext";
import { Badge, Card, Farol } from "@/components/ui";
import { GruposPessoas } from "@/components/GruposPessoas";

const Q_COLORS = ["#0b3d2e", "#c9a227", "#2f6b8f"];

export default function DashboardPage() {
  const { score, alertas } = useScores();
  const criticos = alertas.filter((a) => a.nivel !== "verde");
  const radar = score.quesitos.flatMap((q) =>
    q.itens.map((i) => ({ item: i.codigo, valor: Number(i.valor.toFixed(1)), meta: 80, nome: i.nome })),
  );

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-semibold text-[#0b3d2e]">Visão geral executiva</h2>
        <p className="mt-1 text-sm text-[#4d6b5e]">
          Simulação interna a partir da Ficha da Área 27 (2025–2028). A ficha avalia por
          estratificação comparativa entre programas; os pesos entre quesitos (30/40/30) e os
          cortes de nota são convenções internas de gestão, não regras oficiais da CAPES.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-4">
        <Card className="md:col-span-1 flex flex-col items-center justify-center py-8">
          <p className="text-xs uppercase tracking-widest text-[#4d6b5e]">Nota estimada</p>
          <p className="mt-2 text-6xl font-semibold text-[#0b3d2e]">{score.notaEstimada}</p>
          <Badge tone="gold">{score.conceito}</Badge>
          <p className="mt-3 text-sm text-[#4d6b5e]">{score.geral.toFixed(0)}% de atendimento às metas internas</p>
        </Card>
        {score.quesitos.map((q, idx) => (
          <Card key={q.codigo}>
            <p className="text-xs uppercase tracking-widest text-[#4d6b5e]">{q.codigo} · peso {q.peso}%</p>
            <h3 className="mt-1 font-semibold text-[#0b3d2e]">{q.nome}</h3>
            <div className="mx-auto h-36 w-36">
              <ResponsiveContainer>
                <PieChart>
                  <Pie
                    data={[
                      { name: "atingido", value: q.valor },
                      { name: "gap", value: Math.max(0, 100 - q.valor) },
                    ]}
                    innerRadius={42}
                    outerRadius={58}
                    dataKey="value"
                    startAngle={90}
                    endAngle={-270}
                  >
                    <Cell fill={Q_COLORS[idx]} />
                    <Cell fill="#e6eee9" />
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
            </div>
            <p className="text-center text-2xl font-semibold" style={{ color: Q_COLORS[idx] }}>
              {q.valor.toFixed(1)}
            </p>
            <ul className="mt-3 space-y-1 text-xs text-[#4d6b5e]">
              {q.itens.map((i) => (
                <li key={i.codigo} className="flex justify-between gap-2">
                  <span>{i.codigo}</span>
                  <span className="font-medium text-[#12231c]">{i.valor.toFixed(0)}</span>
                </li>
              ))}
            </ul>
          </Card>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-5">
        <Card className="lg:col-span-2">
          <h3 className="font-semibold text-[#0b3d2e]">Radar dos itens da ficha × meta (80)</h3>
          <div className="h-80">
            <ResponsiveContainer>
              <RadarChart data={radar}>
                <PolarGrid stroke="#d7e3dc" />
                <PolarAngleAxis dataKey="item" tick={{ fontSize: 11, fill: "#345445" }} />
                <Radar dataKey="meta" stroke="#8aa79a" fill="none" strokeDasharray="4 3" />
                <Radar dataKey="valor" stroke="#0b3d2e" fill="#0b3d2e" fillOpacity={0.25} />
                <Tooltip />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </Card>
        <Card className="lg:col-span-3">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="font-semibold text-[#0b3d2e]">Farol de travas normativas</h3>
            <span className="text-xs text-[#4d6b5e]">{criticos.length} pontos de atenção</span>
          </div>
          <div className="grid gap-2 sm:grid-cols-2">
            {alertas.map((a) => (
              <div
                key={a.id}
                className="flex gap-3 rounded-xl border border-[#e6eee9] bg-[#f8fbf9] p-3"
              >
                <div className="pt-1">
                  <Farol nivel={a.nivel} />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="truncate text-sm font-medium">{a.titulo}</p>
                    <Badge
                      tone={a.nivel === "verde" ? "green" : a.nivel === "amarelo" ? "yellow" : "red"}
                    >
                      {a.comissao}
                    </Badge>
                  </div>
                  <p className="mt-0.5 text-xs text-[#4d6b5e]">{a.descricao}</p>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>

      <GruposPessoas />

      <Card>
        <h3 className="mb-3 font-semibold text-[#0b3d2e]">Detalhamento dos itens</h3>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead className="text-xs uppercase tracking-wide text-[#4d6b5e]">
              <tr>
                <th className="pb-2">Item</th>
                <th className="pb-2">Peso no quesito</th>
                <th className="pb-2">% da meta interna</th>
                <th className="pb-2">Leitura operacional</th>
              </tr>
            </thead>
            <tbody>
              {score.quesitos.flatMap((q) =>
                q.itens.map((i) => (
                  <tr key={i.codigo} className="border-t border-[#e6eee9]">
                    <td className="py-3">
                      <span className="font-medium">{i.codigo}</span>
                      <span className="ml-2 text-[#4d6b5e]">{i.nome}</span>
                    </td>
                    <td>{i.pesoNoQuesito}%</td>
                    <td className="font-semibold">{i.valor.toFixed(1)}</td>
                    <td className="text-xs text-[#4d6b5e]">{i.detalhes.join(" · ")}</td>
                  </tr>
                )),
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
