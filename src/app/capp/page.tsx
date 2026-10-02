"use client";

import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { PONTOS_QUALIS } from "@/lib/constants";
import { melhoresPorDocente, ndp } from "@/lib/scoring";
import { useAppData, useScores } from "@/context/AppDataContext";
import { Badge, Card, Farol } from "@/components/ui";

export default function CappPage() {
  const { state, setState } = useAppData();
  const { alertas, score } = useScores();
  const permanentes = ndp(state);
  const q2 = score.quesitos.find((q) => q.codigo === "Q2");
  const travas = alertas.filter((a) => a.comissao === "CAPP");
  const medias = permanentes.map((d) => {
    const top = melhoresPorDocente(state, d.id, state.config.nMelhoresProdutos);
    const media =
      top.reduce((acc, p) => acc + PONTOS_QUALIS[p.classificacao], 0) / Math.max(1, top.length);
    return { nome: d.nome.split(" ")[0], media: Number(media.toFixed(1)) };
  });

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-semibold text-[#0b3d2e]">CAPP — Pesquisa e produção</h2>
        <p className="mt-1 text-sm text-[#4d6b5e]">
          Quatro melhores produtos por DP, Qualis/PTT (TA1–TA4), mediana da área e travas de
          coautoria (máx. 2 discentes e 2 DPs).
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        {q2?.itens.map((i) => (
          <Card key={i.codigo}>
            <p className="text-xs text-[#4d6b5e]">{i.codigo}</p>
            <h3 className="font-semibold text-[#0b3d2e]">{i.nome}</h3>
            <p className="mt-2 text-3xl font-semibold">{i.valor.toFixed(1)}</p>
            <p className="mt-2 text-xs text-[#4d6b5e]">{i.detalhes.join(" · ")}</p>
          </Card>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <h3 className="mb-2 font-semibold text-[#0b3d2e]">Média dos n melhores por DP</h3>
          <div className="h-64">
            <ResponsiveContainer>
              <BarChart data={medias}>
                <XAxis dataKey="nome" tick={{ fontSize: 10 }} />
                <YAxis />
                <Tooltip />
                <Bar dataKey="media" fill="#0b3d2e" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <p className="mt-2 text-xs text-[#4d6b5e]">
            Mediana da área configurada: {state.config.medianaArea} pontos · n = {state.config.nMelhoresProdutos}
          </p>
        </Card>
        <Card>
          <h3 className="mb-3 font-semibold text-[#0b3d2e]">Travas CAPP</h3>
          <div className="space-y-3">
            {travas.map((a) => (
              <div key={a.id} className="flex gap-2 text-sm">
                <Farol nivel={a.nivel} />
                <div>
                  <p className="font-medium">{a.titulo}</p>
                  <p className="text-xs text-[#4d6b5e]">{a.descricao}</p>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>

      <Card>
        <h3 className="mb-4 font-semibold text-[#0b3d2e]">Quadro das 4 melhores produções por permanente</h3>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[900px] text-left text-sm">
            <thead className="text-xs uppercase text-[#4d6b5e]">
              <tr>
                <th className="pb-2">Docente</th>
                <th className="pb-2">1ª</th>
                <th className="pb-2">2ª</th>
                <th className="pb-2">3ª</th>
                <th className="pb-2">4ª</th>
                <th className="pb-2">1 PTT + 2 bib</th>
              </tr>
            </thead>
            <tbody>
              {permanentes.map((d) => {
                const top = melhoresPorDocente(state, d.id, 4);
                const all = state.producoes.filter((p) => p.docenteIds.includes(d.id));
                const ok = all.some((p) => p.tipo === "ptt") && all.filter((p) => p.tipo === "bibliografica").length >= 2;
                return (
                  <tr key={d.id} className="border-t border-[#e6eee9] align-top">
                    <td className="py-3 font-medium">{d.nome}</td>
                    {[0, 1, 2, 3].map((idx) => {
                      const p = top[idx];
                      return (
                        <td key={idx} className="py-3">
                          {p ? (
                            <div>
                              <Badge tone={p.tipo === "ptt" ? "gold" : "neutral"}>{p.classificacao}</Badge>
                              <p className="mt-1 max-w-[180px] text-xs text-[#4d6b5e]">{p.titulo}</p>
                              <p className="text-[11px]">{PONTOS_QUALIS[p.classificacao]} pts</p>
                            </div>
                          ) : (
                            <span className="text-xs text-red-600">lacuna</span>
                          )}
                        </td>
                      );
                    })}
                    <td className="py-3">
                      <Badge tone={ok ? "green" : "red"}>{ok ? "atende" : "pendente"}</Badge>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Card>

      <Card>
        <h3 className="mb-3 font-semibold text-[#0b3d2e]">Produções e coautorias</h3>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[800px] text-left text-sm">
            <thead className="text-xs uppercase text-[#4d6b5e]">
              <tr>
                <th className="pb-2">Título</th>
                <th className="pb-2">Tipo</th>
                <th className="pb-2">Classe</th>
                <th className="pb-2">DPs</th>
                <th className="pb-2">Discentes</th>
                <th className="pb-2">Top 10</th>
              </tr>
            </thead>
            <tbody>
              {state.producoes.map((p) => (
                <tr key={p.id} className="border-t border-[#e6eee9]">
                  <td className="py-2">{p.titulo}</td>
                  <td>{p.tipo}</td>
                  <td>{p.classificacao}</td>
                  <td className={p.docenteIds.length > 2 ? "text-red-600 font-medium" : ""}>
                    {p.docenteIds.length}
                  </td>
                  <td className={p.discenteIds.length > 2 ? "text-red-600 font-medium" : ""}>
                    {p.discenteIds.length}
                  </td>
                  <td>
                    <input
                      type="checkbox"
                      checked={p.entreMelhores10}
                      onChange={(e) =>
                        setState((s) => ({
                          ...s,
                          producoes: s.producoes.map((x) =>
                            x.id === p.id ? { ...x, entreMelhores10: e.target.checked } : x,
                          ),
                        }))
                      }
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
