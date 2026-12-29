"use client";

import { useMemo, useState } from "react";
import { useAppData } from "@/context/AppDataContext";
import { Apa } from "@/components/Apa";
import { Badge, Button, Card, Field, inputCls } from "@/components/ui";
import type { Classificacao, Producao, TipoProducao } from "@/lib/types";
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
  const { state, setState } = useAppData();
  const [editando, setEditando] = useState<Producao | null>(null);
  const [aviso, setAviso] = useState("");
  const nomes = new Map(state.docentes.map((d) => [d.id, d.nome]));
  const selecionadasDe = (docenteId: string) =>
    state.producoes.filter((p) => (p.selecionadaPor ?? []).includes(docenteId));
  function alternar(p: Producao, docenteId: string) {
    const atuais = p.selecionadaPor ?? [];
    const ligada = atuais.includes(docenteId);
    if (!ligada && selecionadasDe(docenteId).length >= 4) {
      setAviso("Máximo de 4 itens por docente (ficha, item 2.4). Desligue um item antes.");
      return;
    }
    if (!ligada && atuais.length >= 2) {
      setAviso("Esta produção já é aproveitada por 2 docentes (máximo da ficha).");
      return;
    }
    setAviso("");
    setState((s) => ({
      ...s,
      producoes: s.producoes.map((x) =>
        x.id === p.id
          ? { ...x, selecionadaPor: ligada ? atuais.filter((id) => id !== docenteId) : [...atuais, docenteId] }
          : x,
      ),
    }));
  }
  function excluirProducao(p: Producao) {
    if (!window.confirm(`Excluir esta produção?\n\n${p.titulo}`)) return;
    setState((s) => ({
      ...s,
      producoes: s.producoes.filter((x) => x.id !== p.id),
      excluidas: [...(s.excluidas ?? []), p.id],
    }));
  }
  function salvarEdicao() {
    if (!editando) return;
    setState((s) => ({
      ...s,
      producoes: s.producoes.map((x) => (x.id === editando.id ? editando : x)),
    }));
    setEditando(null);
  }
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
          <p className="text-sm text-[#4d6b5e]">
            Produção de cada docente em formato APA. Botão I/O seleciona o item para as
            4 melhores do docente (2.4): máximo 4 por docente, máximo 2 docentes por
            produção, composição mínima de 1 PTT + 2 bibliográficas.
          </p>
          {aviso ? <p className="text-sm font-medium text-red-700">{aviso}</p> : null}
          {docentes.map((d) => {
            const prods = state.producoes
              .filter((p) => p.docenteIds.includes(d.id))
              .sort((a, b) => b.ano - a.ano || a.titulo.localeCompare(b.titulo));
            const sel = selecionadasDe(d.id);
            const basePontos = sel.length ? sel : prods;
            const pontos4 = basePontos
              .map((p) => PONTOS_QUALIS[p.classificacao])
              .sort((a, b) => b - a)
              .slice(0, 4)
              .reduce((a, b) => a + b, 0);
            const ptt = sel.filter((p) => p.tipo === "ptt").length;
            const bib = sel.filter((p) => p.tipo === "bibliografica").length;
            return (
              <Card key={d.id} className="scroll-mt-24">
                <details>
                  <summary className="cursor-pointer">
                    <span id={d.id} className="font-semibold text-[#0b3d2e]">{d.nome}</span>{" "}
                    <span className="text-sm text-[#4d6b5e]">
                      · {d.categoria} · {d.linha} · {prods.length} produções · selecionadas {sel.length}/4
                      {sel.length ? ` (PTT ${ptt} · bibliográficas ${bib})` : ""}
                      {sel.length && (ptt < 1 || bib < 2) ? " · ⚠ falta 1 PTT + 2 bibliográficas" : ""}
                    </span>
                  </summary>
                  <div className="mt-3 flex flex-wrap gap-x-6 gap-y-2">
                    <Meta rotulo="4 melhores (pontos oficiais)" valor={`${pontos4} de 32`} />
                    <Meta rotulo="Captação externa" valor={d.captaRecursosExternos ? "registrada" : "não registrada"} />
                    <Meta rotulo="Orientações ativas" valor={d.orientacoesAtivas || "não cadastrado"} />
                    <Meta rotulo="H Scopus (aprox.) / H SPELL" valor={`${d.hIndexScopus || "—"} / ${d.hSpell || "—"}`} />
                    {d.lattes ? (
                      <Meta rotulo="Currículo" valor={<a className="font-medium text-[#0b3d2e] underline" href={d.lattes} target="_blank" rel="noreferrer">Lattes</a>} />
                    ) : null}
                  </div>
                  <div className="mt-3 space-y-2 border-t border-[#e6eee9] pt-3">
                    {prods.length === 0 ? (
                      <p className="text-sm text-[#4d6b5e]">Nenhuma produção cadastrada.</p>
                    ) : (
                      prods.map((p) => {
                        const ligada = (p.selecionadaPor ?? []).includes(d.id);
                        return (
                          <div key={p.id} className="flex items-start gap-3 border-b border-[#e6eee9] pb-2">
                            <button
                              aria-label={ligada ? "Desligar seleção" : "Ligar seleção"}
                              title={ligada ? "Selecionada para as 4 melhores" : "Selecionar para as 4 melhores"}
                              onClick={() => alternar(p, d.id)}
                              className={`mt-0.5 shrink-0 rounded-full px-2.5 py-0.5 text-xs font-bold ${ligada ? "bg-[#0b3d2e] text-white" : "bg-white text-[#4d6b5e] ring-1 ring-[#d7e3dc]"}`}
                            >
                              {ligada ? "I" : "O"}
                            </button>
                            <div className="min-w-0 flex-1">
                              <p className="text-sm"><Apa p={p} nomes={nomes} destaqueId={d.id} /></p>
                              <p className="text-xs text-[#4d6b5e]">
                                {p.tipo} · {p.classificacao} · {PONTOS_QUALIS[p.classificacao]} pts · aproveitada por {(p.selecionadaPor ?? []).length}/2 docentes
                              </p>
                              {editando?.id === p.id ? (
                                <div className="mt-2 grid gap-2 md:grid-cols-2">
                                  <Field label="Autores (APA)">
                                    <input className={inputCls} value={editando.autores ?? ""} onChange={(e) => setEditando({ ...editando, autores: e.target.value })} />
                                  </Field>
                                  <Field label="Ano">
                                    <input type="number" className={inputCls} value={editando.ano} onChange={(e) => setEditando({ ...editando, ano: Number(e.target.value) })} />
                                  </Field>
                                  <Field label="Título">
                                    <input className={inputCls} value={editando.titulo} onChange={(e) => setEditando({ ...editando, titulo: e.target.value })} />
                                  </Field>
                                  <Field label="Veículo (periódico/evento/editora)">
                                    <input className={inputCls} value={editando.veiculo ?? ""} onChange={(e) => setEditando({ ...editando, veiculo: e.target.value })} />
                                  </Field>
                                  <Field label="DOI">
                                    <input className={inputCls} value={editando.doi ?? ""} onChange={(e) => setEditando({ ...editando, doi: e.target.value })} />
                                  </Field>
                                  <Field label="Volume">
                                <input className={inputCls} value={editando.volume ?? ""} onChange={(e) => setEditando({ ...editando, volume: e.target.value })} />
                              </Field>
                              <Field label="Número">
                                <input className={inputCls} value={editando.numero ?? ""} onChange={(e) => setEditando({ ...editando, numero: e.target.value })} />
                              </Field>
                              <Field label="Páginas">
                                <input className={inputCls} value={editando.paginas ?? ""} onChange={(e) => setEditando({ ...editando, paginas: e.target.value })} />
                              </Field>
                              <Field label="Tipo">
                                    <select className={inputCls} value={editando.tipo} onChange={(e) => setEditando({ ...editando, tipo: e.target.value as TipoProducao })}>
                                      <option value="bibliografica">Bibliográfica</option>
                                      <option value="ptt">PTT</option>
                                      <option value="evento">Evento</option>
                                    </select>
                                  </Field>
                                  <Field label="Classe">
                                    <select className={inputCls} value={editando.classificacao} onChange={(e) => setEditando({ ...editando, classificacao: e.target.value as Classificacao })}>
                                      {["MB", "B", "R", "F", "TA1", "TA2", "TA3", "TA4"].map((c) => (
                                        <option key={c}>{c}</option>
                                      ))}
                                    </select>
                                  </Field>
                                  <div className="flex items-end gap-2">
                                    <Button onClick={salvarEdicao}>Salvar correção</Button>
                                    <button className="text-sm underline" onClick={() => setEditando(null)}>Cancelar</button>
                                  </div>
                                </div>
                              ) : null}
                            </div>
                            <span className="flex shrink-0 flex-col items-end gap-1">
                              <button className="text-xs text-[#0b3d2e] underline" onClick={() => setEditando(p)}>
                                corrigir
                              </button>
                              <button className="text-xs text-red-600 underline" onClick={() => excluirProducao(p)}>
                                excluir
                              </button>
                            </span>
                          </div>
                        );
                      })
                    )}
                  </div>
                </details>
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
                  <span className="text-sm text-[#12231c]"><Apa p={p} nomes={nomes} /></span>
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
