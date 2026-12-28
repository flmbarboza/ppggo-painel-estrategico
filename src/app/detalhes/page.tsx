"use client";

import { useMemo, useState } from "react";
import { useAppData } from "@/context/AppDataContext";
import { Badge, Card, inputCls } from "@/components/ui";
import { PONTOS_QUALIS } from "@/lib/constants";

type Aba = "docentes" | "producoes" | "discentes" | "egressos";

const ABAS: { id: Aba; rotulo: string }[] = [
  { id: "docentes", rotulo: "Docentes" },
  { id: "producoes", rotulo: "Produções" },
  { id: "discentes", rotulo: "Discentes" },
  { id: "egressos", rotulo: "Egressos" },
];

function Meta({ rotulo, valor }: { rotulo: string; valor: React.ReactNode }) {
  return (
    <div className="min-w-36">
      <p className="text-[11px] uppercase tracking-wide text-[#4d6b5e]">{rotulo}</p>
      <p className="text-sm text-[#12231c]">{valor}</p>
    </div>
  );
}

export default function DetalhesPage() {
  const { state } = useAppData();
  const [aba, setAba] = useState<Aba>("docentes");
  const [busca, setBusca] = useState("");
  const q = busca.trim().toLowerCase();
  const nomeDocente = (id: string) =>
    state.docentes.find((d) => d.id === id)?.nome ?? id;

  const docentes = useMemo(
    () =>
      state.docentes.filter(
        (d) => !q || d.nome.toLowerCase().includes(q) || d.linha.toLowerCase().includes(q),
      ),
    [state.docentes, q],
  );
  const producoes = useMemo(
    () =>
      [...state.producoes]
        .sort((a, b) => b.ano - a.ano || a.titulo.localeCompare(b.titulo))
        .filter(
          (p) =>
            !q ||
            p.titulo.toLowerCase().includes(q) ||
            p.docenteIds.some((id) => nomeDocente(id).toLowerCase().includes(q)),
        ),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [state.producoes, state.docentes, q],
  );
  const discentes = state.discentes.filter(
    (d) => d.tipo !== "egresso" && (!q || d.nome.toLowerCase().includes(q)),
  );
  const egressos = state.discentes.filter(
    (d) => d.tipo === "egresso" && (!q || d.nome.toLowerCase().includes(q)),
  );

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-semibold text-[#0b3d2e]">Detalhes e metadados</h2>
        <p className="mt-1 text-sm text-[#4d6b5e]">
          Base cadastrada do painel. Pontos de produção no formato oficial da ficha:
          artigo MB=8, B=4, R=2, F=1; PTT TA1=8, TA2=4, TA3=2, TA4=0.
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {ABAS.map((a) => (
          <button
            key={a.id}
            type="button"
            onClick={() => setAba(a.id)}
            className={`rounded-full px-4 py-1.5 text-sm font-medium ${
              aba === a.id
                ? "bg-[#0b3d2e] text-white"
                : "bg-white text-[#0b3d2e] ring-1 ring-[#d7e3dc]"
            }`}
          >
            {a.rotulo}
          </button>
        ))}
        <input
          className={`${inputCls} ml-auto max-w-xs`}
          placeholder="Buscar por nome, título ou linha…"
          value={busca}
          onChange={(e) => setBusca(e.target.value)}
        />
      </div>

      {aba === "docentes" ? (
        <div className="space-y-3">
          {docentes.map((d) => {
            const prods = state.producoes.filter((p) => p.docenteIds.includes(d.id));
            const pontos4 = prods
              .map((p) => PONTOS_QUALIS[p.classificacao])
              .sort((a, b) => b - a)
              .slice(0, 4)
              .reduce((a, b) => a + b, 0);
            return (
              <Card key={d.id} className="scroll-mt-24">
                <div id={d.id} className="flex flex-wrap items-center gap-2">
                  <h3 className="font-semibold text-[#0b3d2e]">{d.nome}</h3>
                  <Badge tone={d.categoria === "permanente" ? "green" : "neutral"}>
                    {d.categoria}
                  </Badge>
                  <Badge>{d.linha}</Badge>
                  {d.bolsaProdutividade ? <Badge tone="gold">bolsa produtividade</Badge> : null}
                  {d.lattes ? (
                    <a
                      className="ml-auto text-sm font-medium text-[#0b3d2e] underline"
                      href={d.lattes}
                      target="_blank"
                      rel="noreferrer"
                    >
                      Currículo Lattes
                    </a>
                  ) : null}
                </div>
                <div className="mt-3 flex flex-wrap gap-x-6 gap-y-2">
                  <Meta rotulo="Produções cadastradas" valor={prods.length} />
                  <Meta rotulo="4 melhores (pontos oficiais)" valor={`${pontos4} de 32`} />
                  <Meta
                    rotulo="PTT / bibliográficas"
                    valor={`${prods.filter((p) => p.tipo === "ptt").length} / ${prods.filter((p) => p.tipo === "bibliografica").length}`}
                  />
                  <Meta
                    rotulo="Captação externa"
                    valor={d.captaRecursosExternos ? "registrada" : "não registrada"}
                  />
                  <Meta rotulo="Orientações ativas" valor={d.orientacoesAtivas || "não cadastrado"} />
                  <Meta rotulo="H Scopus / H SPELL" valor={`${d.hIndexScopus || "—"} / ${d.hSpell || "—"}`} />
                </div>
                {prods.length ? (
                  <ul className="mt-3 space-y-1 border-t border-[#e6eee9] pt-3 text-sm">
                    {prods.map((p) => (
                      <li key={p.id} className="flex flex-wrap gap-x-2">
                        <span className="text-[#4d6b5e]">{p.ano}</span>
                        <span>{p.titulo}</span>
                        <Badge tone="neutral">
                          {p.classificacao} · {PONTOS_QUALIS[p.classificacao]} pts
                        </Badge>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="mt-3 text-sm text-[#4d6b5e]">Nenhuma produção cadastrada.</p>
                )}
              </Card>
            );
          })}
        </div>
      ) : null}

      {aba === "producoes" ? (
        <Card>
          <p className="mb-3 text-sm text-[#4d6b5e]">{producoes.length} produções</p>
          <ul className="divide-y divide-[#e6eee9]">
            {producoes.map((p) => (
              <li key={p.id} className="py-3">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-medium text-[#12231c]">{p.titulo}</span>
                  <Badge tone={p.tipo === "ptt" ? "gold" : "green"}>{p.tipo}</Badge>
                  <Badge>
                    {p.classificacao} · {PONTOS_QUALIS[p.classificacao]} pts
                  </Badge>
                </div>
                <div className="mt-2 flex flex-wrap gap-x-6 gap-y-1">
                  <Meta rotulo="Ano" valor={p.ano} />
                  <Meta
                    rotulo="Docentes"
                    valor={p.docenteIds.map(nomeDocente).join("; ") || "—"}
                  />
                  <Meta rotulo="Fonte" valor="Lattes (coleta 25/12/2026)" />
                </div>
              </li>
            ))}
          </ul>
        </Card>
      ) : null}

      {aba === "discentes" || aba === "egressos" ? (
        <Card>
          {(aba === "discentes" ? discentes : egressos).length === 0 ? (
            <p className="text-sm text-[#4d6b5e]">
              Base ainda não cadastrada — coleta do site do programa em andamento.
            </p>
          ) : (
            <ul className="divide-y divide-[#e6eee9]">
              {(aba === "discentes" ? discentes : egressos).map((d) => (
                <li key={d.id} className="py-3">
                  <p className="font-medium text-[#12231c]">{d.nome}</p>
                  <div className="mt-1 flex flex-wrap gap-x-6 gap-y-1">
                    <Meta rotulo="Linha de pesquisa" valor={d.linha} />
                    {d.anoIngresso ? <Meta rotulo="Ingresso" valor={d.anoIngresso} /> : null}
                    {d.anoDefesa ? <Meta rotulo="Defesa" valor={d.anoDefesa} /> : null}
                    {d.orientador ? <Meta rotulo="Orientador(a)" valor={d.orientador} /> : null}
                    {d.tituloTrabalho ? <Meta rotulo="Trabalho" valor={d.tituloTrabalho} /> : null}
                    {d.areaAtuacao ? <Meta rotulo="Atuação" valor={d.areaAtuacao} /> : null}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Card>
      ) : null}
    </div>
  );
}
