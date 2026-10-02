"use client";

import { formatBRL, uid } from "@/lib/constants";
import { ndp } from "@/lib/scoring";
import { useAppData, useScores } from "@/context/AppDataContext";
import { Badge, Button, Card, Farol, Field, inputCls } from "@/components/ui";

export default function CpeciPage() {
  const { state, setState } = useAppData();
  const { alertas, score } = useScores();
  const permanentes = ndp(state);
  const q3 = score.quesitos.find((q) => q.codigo === "Q3");
  const cpeci = alertas.filter((a) => a.comissao === "CPECI");

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-semibold text-[#0b3d2e]">CPECI — Infraestrutura, planejamento e impacto</h2>
        <p className="mt-1 text-sm text-[#4d6b5e]">
          Travas do NDP, projetos com financiamento externo, internacionalização e os 2 casos de impacto
          do Quesito 3.
        </p>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {cpeci.map((a) => (
          <Card key={a.id} className="flex gap-3">
            <div className="pt-1">
              <Farol nivel={a.nivel} />
            </div>
            <div>
              <p className="text-sm font-medium">{a.titulo}</p>
              <p className="text-xs text-[#4d6b5e]">{a.descricao}</p>
            </div>
          </Card>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        {q3?.itens.map((i) => (
          <Card key={i.codigo}>
            <p className="text-xs text-[#4d6b5e]">{i.codigo}</p>
            <h3 className="font-semibold">{i.nome}</h3>
            <p className="mt-2 text-3xl font-semibold text-[#0b3d2e]">{i.valor.toFixed(1)}</p>
            <p className="mt-2 text-xs text-[#4d6b5e]">{i.detalhes.join(" · ")}</p>
          </Card>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <div className="mb-3 flex items-center justify-between">
            <h3 className="font-semibold text-[#0b3d2e]">Projetos com financiamento externo</h3>
            <Button
              onClick={() =>
                setState((s) => ({
                  ...s,
                  projetos: [
                    ...s.projetos,
                    {
                      id: uid("pj"),
                      titulo: "Novo projeto",
                      agencia: "FAPEMIG",
                      valor: 0,
                      docenteId: permanentes[0]?.id ?? "",
                      internacional: false,
                      vigencia: "2025–2028",
                    },
                  ],
                }))
              }
            >
              Novo projeto
            </Button>
          </div>
          <div className="space-y-3">
            {state.projetos.map((p) => (
              <div key={p.id} className="grid gap-2 rounded-xl border border-[#e6eee9] p-3 md:grid-cols-2">
                <input
                  className={inputCls}
                  value={p.titulo}
                  onChange={(e) =>
                    setState((s) => ({
                      ...s,
                      projetos: s.projetos.map((x) => (x.id === p.id ? { ...x, titulo: e.target.value } : x)),
                    }))
                  }
                />
                <input
                  className={inputCls}
                  value={p.agencia}
                  onChange={(e) =>
                    setState((s) => ({
                      ...s,
                      projetos: s.projetos.map((x) => (x.id === p.id ? { ...x, agencia: e.target.value } : x)),
                    }))
                  }
                />
                <input
                  className={inputCls}
                  type="number"
                  value={p.valor}
                  onChange={(e) =>
                    setState((s) => ({
                      ...s,
                      projetos: s.projetos.map((x) =>
                        x.id === p.id ? { ...x, valor: Number(e.target.value) } : x,
                      ),
                    }))
                  }
                />
                <select
                  className={inputCls}
                  value={p.docenteId}
                  onChange={(e) =>
                    setState((s) => ({
                      ...s,
                      projetos: s.projetos.map((x) =>
                        x.id === p.id ? { ...x, docenteId: e.target.value } : x,
                      ),
                    }))
                  }
                >
                  {state.docentes.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.nome}
                    </option>
                  ))}
                </select>
                <label className="flex items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    checked={p.internacional}
                    onChange={(e) =>
                      setState((s) => ({
                        ...s,
                        projetos: s.projetos.map((x) =>
                          x.id === p.id ? { ...x, internacional: e.target.checked } : x,
                        ),
                      }))
                    }
                  />
                  Internacionalização
                </label>
                <p className="text-xs text-[#4d6b5e]">{formatBRL(p.valor)} · {p.vigencia}</p>
              </div>
            ))}
          </div>
        </Card>

        <Card>
          <div className="mb-3 flex items-center justify-between">
            <h3 className="font-semibold text-[#0b3d2e]">Memorial dos 2 casos de impacto</h3>
            <Badge tone={state.casosImpacto.length >= 2 ? "green" : "yellow"}>
              {state.casosImpacto.length}/2
            </Badge>
          </div>
          <div className="space-y-4">
            {state.casosImpacto.map((c) => (
              <div key={c.id} className="space-y-2">
                <Field label="Título">
                  <input
                    className={inputCls}
                    value={c.titulo}
                    onChange={(e) =>
                      setState((s) => ({
                        ...s,
                        casosImpacto: s.casosImpacto.map((x) =>
                          x.id === c.id ? { ...x, titulo: e.target.value } : x,
                        ),
                      }))
                    }
                  />
                </Field>
                <Field label="Período">
                  <input
                    className={inputCls}
                    value={c.periodo}
                    onChange={(e) =>
                      setState((s) => ({
                        ...s,
                        casosImpacto: s.casosImpacto.map((x) =>
                          x.id === c.id ? { ...x, periodo: e.target.value } : x,
                        ),
                      }))
                    }
                  />
                </Field>
                <textarea
                  className={`${inputCls} min-h-28`}
                  value={c.descricao}
                  onChange={(e) =>
                    setState((s) => ({
                      ...s,
                      casosImpacto: s.casosImpacto.map((x) =>
                        x.id === c.id ? { ...x, descricao: e.target.value } : x,
                      ),
                    }))
                  }
                />
                <textarea
                  className={`${inputCls} min-h-20`}
                  placeholder="Evidências"
                  value={c.evidencias}
                  onChange={(e) =>
                    setState((s) => ({
                      ...s,
                      casosImpacto: s.casosImpacto.map((x) =>
                        x.id === c.id ? { ...x, evidencias: e.target.value } : x,
                      ),
                    }))
                  }
                />
              </div>
            ))}
          </div>
          <div className="mt-4">
            <Field label={`Visibilidade (${state.autoavaliacao.visibilidade})`}>
              <input
                type="range"
                min={0}
                max={100}
                value={state.autoavaliacao.visibilidade}
                onChange={(e) =>
                  setState((s) => ({
                    ...s,
                    autoavaliacao: { ...s.autoavaliacao, visibilidade: Number(e.target.value) },
                  }))
                }
                className="w-full"
              />
            </Field>
            <Field label={`Inovação e transferência (${state.autoavaliacao.inovacao})`}>
              <input
                type="range"
                min={0}
                max={100}
                value={state.autoavaliacao.inovacao}
                onChange={(e) =>
                  setState((s) => ({
                    ...s,
                    autoavaliacao: { ...s.autoavaliacao, inovacao: Number(e.target.value) },
                  }))
                }
                className="w-full"
              />
            </Field>
          </div>
        </Card>
      </div>
    </div>
  );
}
