"use client";

import { useRef, useState } from "react";
import { downloadCsvTemplate, exportWorkbook, importWorkbook } from "@/lib/import-export";
import { uid } from "@/lib/constants";
import { useAppData } from "@/context/AppDataContext";
import { Apa } from "@/components/Apa";
import { Badge, Button, Card, Field, inputCls } from "@/components/ui";
import type { CasoImpacto, CategoriaDocente, Classificacao, Docente, Discente, Producao, TipoDiscente, TipoProducao } from "@/lib/types";

type Tab = "docentes" | "discentes" | "producoes" | "impacto";

const emptyDocente = (linha: string): Docente => ({
  id: uid("dp"),
  nome: "",
  categoria: "permanente",
  linha,
  cargaGraduacaoAno: 180,
  horasPpgQuadrienio: 120,
  horasSemanaPpg: 20,
  cargaEnsinoPpg: 60,
  orientacoesAtivas: 0,
  projetoPci: false,
  hIndexScopus: 0,
  hSpell: 0,
  captaRecursosExternos: false,
  bolsaProdutividade: false,
  acoesImpacto: false,
});

export default function DadosPage() {
  const { state, setState, reset } = useAppData();
  const [tab, setTab] = useState<Tab>("docentes");
  const defaultLinha = state.config.linhas[0] ?? "Linha de pesquisa 1";
  const [editing, setEditing] = useState<Docente>(emptyDocente(defaultLinha));
  const [linhasDraft, setLinhasDraft] = useState<string[]>(state.config.linhas);
  const fileRef = useRef<HTMLInputElement>(null);

  async function onFile(file: File) {
    const buf = await file.arrayBuffer();
    setState(importWorkbook(buf, state));
  }

  function saveLinhas() {
    const linhas = linhasDraft.map((linha) => linha.trim()).filter(Boolean);
    if (!linhas.length) return;

    setState((s) => {
      const linhasAtualizadas = [...new Set(linhas)];
      const linhaPadrao = linhasAtualizadas[0] ?? "Linha de pesquisa 1";

      const docentes = s.docentes.map((d) => ({
        ...d,
        linha: linhasAtualizadas.includes(d.linha) ? d.linha : linhaPadrao,
      }));

      const discentes = s.discentes.map((d) => ({
        ...d,
        linha: linhasAtualizadas.includes(d.linha) ? d.linha : linhaPadrao,
      }));

      return {
        ...s,
        config: { ...s.config, linhas: linhasAtualizadas },
        docentes,
        discentes,
      };
    });
  }

  function saveDocente() {
    setState((s) => {
      const exists = s.docentes.some((d) => d.id === editing.id);
      return {
        ...s,
        docentes: exists
          ? s.docentes.map((d) => (d.id === editing.id ? editing : d))
          : [...s.docentes, editing],
      };
    });
    setEditing(emptyDocente(state.config.linhas[0] ?? "Linha de pesquisa 1"));
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-2xl font-semibold text-[#0b3d2e]">Gestão de dados</h2>
          <p className="mt-1 text-sm text-[#4d6b5e]">
            Cadastro, edição e importação/exportação em Excel. Persistência local no navegador.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="ghost" onClick={downloadCsvTemplate}>
            Baixar modelo
          </Button>
          <Button variant="ghost" onClick={() => exportWorkbook(state)}>
            Exportar Excel
          </Button>
          <Button onClick={() => fileRef.current?.click()}>Importar Excel/CSV</Button>
          <Button variant="danger" onClick={reset}>
            Restaurar exemplo
          </Button>
          <input
            ref={fileRef}
            type="file"
            accept=".xlsx,.xls,.csv"
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) void onFile(f);
              e.target.value = "";
            }}
          />
        </div>
      </div>

      <Card>
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div>
            <h3 className="font-semibold text-[#0b3d2e]">Linhas de pesquisa</h3>
            <p className="text-sm text-[#4d6b5e]">Edite os nomes das linhas e eles serão usados em todos os formulários.</p>
          </div>
          <div className="flex gap-2">
            <Button
              variant="ghost"
              onClick={() => setLinhasDraft((prev) => [...prev, `Linha de pesquisa ${prev.length + 1}`])}
            >
              Adicionar linha
            </Button>
            <Button onClick={saveLinhas}>Salvar linhas</Button>
          </div>
        </div>
        <div className="mt-4 grid gap-2 md:grid-cols-2">
          {linhasDraft.map((linha, index) => (
            <div key={`linha-editor-${index}`} className="flex items-center gap-2">
              <input
                className={inputCls}
                value={linha}
                onChange={(e) =>
                  setLinhasDraft((prev) => prev.map((item, itemIndex) => (itemIndex === index ? e.target.value : item)))
                }
              />
              <button
                type="button"
                className="text-xs text-red-600 disabled:opacity-40"
                disabled={linhasDraft.length <= 1}
                onClick={() => setLinhasDraft((prev) => prev.filter((_, itemIndex) => itemIndex !== index))}
              >
                remover
              </button>
            </div>
          ))}
        </div>
      </Card>

      <div className="flex gap-2">
        {(
          [
            ["docentes", "Docentes"],
            ["discentes", "Discentes e egressos"],
            ["producoes", "Produções"],
            ["impacto", "Impacto (3.3)"],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            onClick={() => setTab(id)}
            className={`rounded-full px-4 py-1.5 text-sm ${tab === id ? "bg-[#0b3d2e] text-white" : "bg-white ring-1 ring-[#d7e3dc]"}`}
          >
            {label}
          </button>
        ))}
      </div>

      {tab === "docentes" ? (
        <div className="grid gap-4 lg:grid-cols-[360px_1fr]">
          <Card>
            <h3 className="mb-3 font-semibold">Cadastro de docente</h3>
            <div className="space-y-3">
              <Field label="Nome">
                <input className={inputCls} value={editing.nome} onChange={(e) => setEditing({ ...editing, nome: e.target.value })} />
              </Field>
              <Field label="Categoria">
                <select
                  className={inputCls}
                  value={editing.categoria}
                  onChange={(e) => setEditing({ ...editing, categoria: e.target.value as CategoriaDocente })}
                >
                  <option value="permanente">Permanente</option>
                  <option value="colaborador">Colaborador</option>
                  <option value="visitante">Visitante</option>
                </select>
              </Field>
              <Field label="Linha">
                <select
                  className={inputCls}
                  value={editing.linha}
                  onChange={(e) => setEditing({ ...editing, linha: e.target.value })}
                >
                  {state.config.linhas.map((l) => (
                    <option key={l}>{l}</option>
                  ))}
                </select>
              </Field>
              <div className="grid grid-cols-2 gap-2">
                <Field label="CHG¹ (h/ano)">
                  <input type="number" className={inputCls} value={editing.cargaGraduacaoAno} onChange={(e) => setEditing({ ...editing, cargaGraduacaoAno: Number(e.target.value) })} />
                </Field>
                <Field label="Horas PPG/quadriênio">
                  <input type="number" className={inputCls} value={editing.horasPpgQuadrienio} onChange={(e) => setEditing({ ...editing, horasPpgQuadrienio: Number(e.target.value) })} />
                </Field>
                <Field label="Horas/semana PPG">
                  <input type="number" className={inputCls} value={editing.horasSemanaPpg} onChange={(e) => setEditing({ ...editing, horasSemanaPpg: Number(e.target.value) })} />
                </Field>
                <Field label="CH ensino PPG">
                  <input type="number" className={inputCls} value={editing.cargaEnsinoPpg} onChange={(e) => setEditing({ ...editing, cargaEnsinoPpg: Number(e.target.value) })} />
                </Field>
                <Field label="Orientações ativas">
                  <input type="number" className={inputCls} value={editing.orientacoesAtivas} onChange={(e) => setEditing({ ...editing, orientacoesAtivas: Number(e.target.value) })} />
                </Field>
                <Field label="H Scopus (aprox. Semantic Scholar)">
                  <input type="number" className={inputCls} value={editing.hIndexScopus} onChange={(e) => setEditing({ ...editing, hIndexScopus: Number(e.target.value) })} />
                </Field>
                <Field label="H SPELL (spell.org.br)">
                  <input type="number" className={inputCls} value={editing.hSpell} onChange={(e) => setEditing({ ...editing, hSpell: Number(e.target.value) })} />
                </Field>
              </div>
              <label className="flex items-center gap-2 text-sm">
                <input type="checkbox" checked={!!editing.chgNaoSeAplica} onChange={(e) => setEditing({ ...editing, chgNaoSeAplica: e.target.checked })} />
                CHG¹ não se aplica (valor não importa)
              </label>
              <p className="text-xs text-[#4d6b5e]">¹ CHG = carga horária na graduação (h/ano). Teto da ficha: 300 h/ano, salvo quando marcado “não se aplica”.</p>
              <label className="flex items-center gap-2 text-sm">
                <input type="checkbox" checked={editing.projetoPci} onChange={(e) => setEditing({ ...editing, projetoPci: e.target.checked })} />
                Projeto PCI (teto 9/10 orientações)
              </label>
              <label className="flex items-center gap-2 text-sm">
                <input type="checkbox" checked={editing.captaRecursosExternos} onChange={(e) => setEditing({ ...editing, captaRecursosExternos: e.target.checked })} />
                Captação de recursos externos
              </label>
              <label className="flex items-center gap-2 text-sm">
                <input type="checkbox" checked={editing.bolsaProdutividade} onChange={(e) => setEditing({ ...editing, bolsaProdutividade: e.target.checked })} />
                Bolsa de produtividade
              </label>
              <label className="flex items-center gap-2 text-sm">
                <input type="checkbox" checked={editing.acoesImpacto} onChange={(e) => setEditing({ ...editing, acoesImpacto: e.target.checked })} />
                Engajado em ações de impacto
              </label>
              <Button onClick={saveDocente}>Salvar docente</Button>
            </div>
          </Card>
          <Card>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[720px] text-left text-sm">
                <thead className="text-xs uppercase text-[#4d6b5e]">
                  <tr>
                    <th className="pb-2">Nome</th>
                    <th className="pb-2">Cat.</th>
                    <th className="pb-2">Linha</th>
                    <th className="pb-2">CHG¹</th>
                    <th className="pb-2">h/sem</th>
                    <th className="pb-2">Ori.</th>
                    <th className="pb-2" />
                  </tr>
                </thead>
                <tbody>
                  {state.docentes.map((d) => (
                    <tr key={d.id} className="border-t border-[#e6eee9]">
                      <td className="py-2 font-medium">{d.nome}</td>
                      <td>
                        <Badge tone={d.categoria === "permanente" ? "green" : "neutral"}>{d.categoria}</Badge>
                      </td>
                      <td className="text-xs">{d.linha}</td>
                      <td className={!d.chgNaoSeAplica && d.cargaGraduacaoAno > 300 ? "text-red-600" : ""}>{d.chgNaoSeAplica ? "n/a" : d.cargaGraduacaoAno}</td>
                      <td>{d.horasSemanaPpg}</td>
                      <td>{d.orientacoesAtivas}</td>
                      <td className="space-x-2 whitespace-nowrap">
                        <button className="text-xs text-[#0b3d2e]" onClick={() => setEditing(d)}>
                          editar
                        </button>
                        <button
                          className="text-xs text-red-600"
                          onClick={() =>
                            setState((s) => ({ ...s, docentes: s.docentes.filter((x) => x.id !== d.id) }))
                          }
                        >
                          excluir
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        </div>
      ) : null}

      {tab === "discentes" ? <DiscentesPanel /> : null}
      {tab === "producoes" ? <ProducoesPanel /> : null}
      {tab === "impacto" ? <ImpactoPanel /> : null}
    </div>
  );
}

function DiscentesPanel() {
  const { state, setState } = useAppData();
  const [form, setForm] = useState<Discente>({
    id: uid("ds"),
    nome: "",
    tipo: "mestrado",
    linha: state.config.linhas[0],
    anoIngresso: 2025,
    empregado: false,
    areaAtuacao: "",
    destaque: false,
    relato: "",
    producaoVinculada: false,
    artigos: 0,
    eventos: 0,
    pontosProducao: 0,
  });

  function save() {
    setState((s) => {
      const exists = s.discentes.some((d) => d.id === form.id);
      return {
        ...s,
        discentes: exists ? s.discentes.map((d) => (d.id === form.id ? form : d)) : [...s.discentes, form],
      };
    });
    setForm({ ...form, id: uid("ds"), nome: "" });
  }

  return (
    <div className="grid gap-4 lg:grid-cols-[360px_1fr]">
      <Card>
        <h3 className="mb-3 font-semibold">Cadastro de discente/egresso</h3>
        <div className="space-y-3">
          <Field label="Nome">
            <input className={inputCls} value={form.nome} onChange={(e) => setForm({ ...form, nome: e.target.value })} />
          </Field>
          <Field label="Tipo">
            <select className={inputCls} value={form.tipo} onChange={(e) => setForm({ ...form, tipo: e.target.value as TipoDiscente })}>
              <option value="mestrado">Mestrado</option>
              <option value="doutorado">Doutorado</option>
              <option value="egresso">Egresso</option>
            </select>
          </Field>
          <Field label="Linha">
            <select className={inputCls} value={form.linha} onChange={(e) => setForm({ ...form, linha: e.target.value })}>
              {state.config.linhas.map((l) => (
                <option key={l}>{l}</option>
              ))}
            </select>
          </Field>
          <div className="grid grid-cols-2 gap-2">
            <Field label="Ingresso">
              <input type="number" className={inputCls} value={form.anoIngresso} onChange={(e) => setForm({ ...form, anoIngresso: Number(e.target.value) })} />
            </Field>
            <Field label="Defesa">
              <input type="number" className={inputCls} value={form.anoDefesa ?? ""} onChange={(e) => setForm({ ...form, anoDefesa: e.target.value ? Number(e.target.value) : undefined })} />
            </Field>
            <Field label="Artigos">
              <input type="number" className={inputCls} value={form.artigos} onChange={(e) => setForm({ ...form, artigos: Number(e.target.value) })} />
            </Field>
            <Field label="Eventos">
              <input type="number" className={inputCls} value={form.eventos} onChange={(e) => setForm({ ...form, eventos: Number(e.target.value) })} />
            </Field>
            <Field label="Pontos produção">
              <input type="number" className={inputCls} value={form.pontosProducao} onChange={(e) => setForm({ ...form, pontosProducao: Number(e.target.value) })} />
            </Field>
          </div>
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={form.producaoVinculada} onChange={(e) => setForm({ ...form, producaoVinculada: e.target.checked })} />
            Produção vinculada à defesa
          </label>
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={form.empregado} onChange={(e) => setForm({ ...form, empregado: e.target.checked })} />
            Empregado
          </label>
          <Field label="Atuação">
            <input className={inputCls} value={form.areaAtuacao} onChange={(e) => setForm({ ...form, areaAtuacao: e.target.value })} />
          </Field>
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={form.destaque} onChange={(e) => setForm({ ...form, destaque: e.target.checked })} />
            Egresso de destaque (item 2.2)
          </label>
          {form.destaque ? (
            <Field label="Janela de destaque">
              <select
                className={inputCls}
                value={form.janelaDestaque ?? "2024-2028"}
                onChange={(e) => setForm({ ...form, janelaDestaque: e.target.value as typeof form.janelaDestaque })}
              >
                <option value="2024-2028">2024–2028</option>
                <option value="2019-2023">2019–2023</option>
                <option value="2014-2018">2014–2018</option>
              </select>
            </Field>
          ) : null}
          <Button onClick={save}>Salvar</Button>
        </div>
      </Card>
      <Card>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[700px] text-left text-sm">
            <thead className="text-xs uppercase text-[#4d6b5e]">
              <tr>
                <th className="pb-2">Nome</th>
                <th className="pb-2">Tipo</th>
                <th className="pb-2">Defesa</th>
                <th className="pb-2">Artigos</th>
                <th className="pb-2">Emprego</th>
                <th className="pb-2" />
              </tr>
            </thead>
            <tbody>
              {state.discentes.map((d) => (
                <tr key={d.id} className="border-t border-[#e6eee9]">
                  <td className="py-2 font-medium">{d.nome}</td>
                  <td>{d.tipo}</td>
                  <td>{d.anoDefesa ?? "—"}</td>
                  <td>{d.artigos}</td>
                  <td>{d.empregado ? "sim" : "não"}</td>
                  <td className="space-x-2">
                    <button className="text-xs text-[#0b3d2e]" onClick={() => setForm(d)}>
                      editar
                    </button>
                    <button
                      className="text-xs text-red-600"
                      onClick={() => setState((s) => ({ ...s, discentes: s.discentes.filter((x) => x.id !== d.id) }))}
                    >
                      excluir
                    </button>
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

function ProducoesPanel() {
  const { state, setState } = useAppData();
  const [editando, setEditando] = useState<Producao | null>(null);
  const [aviso, setAviso] = useState("");
  const nomes = new Map(state.docentes.map((d) => [d.id, d.nome]));

  function selecionadasDe(docenteId: string) {
    return state.producoes.filter((p) => (p.selecionadaPor ?? []).includes(docenteId));
  }

  function alternar(p: Producao, docenteId: string) {
    const atuais = p.selecionadaPor ?? [];
    const ligada = atuais.includes(docenteId);
    if (!ligada) {
      if (selecionadasDe(docenteId).length >= 4) {
        setAviso("Máximo de 4 itens por docente (ficha, item 2.4). Desligue um item antes.");
        return;
      }
      if (atuais.length >= 2) {
        setAviso("Esta produção já é aproveitada por 2 docentes (máximo da ficha).");
        return;
      }
    }
    setAviso("");
    setState((s) => ({
      ...s,
      producoes: s.producoes.map((x) =>
        x.id === p.id
          ? {
              ...x,
              selecionadaPor: ligada
                ? atuais.filter((id) => id !== docenteId)
                : [...atuais, docenteId],
            }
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

  return (
    <div className="space-y-3">
      <p className="text-sm text-[#4d6b5e]">
        Produção de cada docente em formato APA. Botão I/O seleciona o item para as
        4 melhores do docente (2.4): máximo 4 por docente, máximo 2 docentes por
        produção, composição mínima de 1 PTT + 2 bibliográficas.
      </p>
      {aviso ? <p className="text-sm font-medium text-red-700">{aviso}</p> : null}
      {state.docentes.map((d) => {
        const prods = state.producoes
          .filter((p) => p.docenteIds.includes(d.id))
          .sort((a, b) => b.ano - a.ano || a.titulo.localeCompare(b.titulo));
        const sel = selecionadasDe(d.id);
        const ptt = sel.filter((p) => p.tipo === "ptt").length;
        const bib = sel.filter((p) => p.tipo === "bibliografica").length;
        const composicaoOk = sel.length === 0 || (ptt >= 1 && bib >= 2);
        return (
          <Card key={d.id}>
            <details>
              <summary className="cursor-pointer font-semibold">
                {d.nome}{" "}
                <span className="text-sm font-normal text-[#4d6b5e]">
                  · {prods.length} produções · selecionadas {sel.length}/4
                  {sel.length ? ` (PTT ${ptt} · bibliográficas ${bib})` : ""}
                  {!composicaoOk ? " · ⚠ falta 1 PTT + 2 bibliográficas" : ""}
                </span>
              </summary>
              <div className="mt-3 space-y-2">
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
                          className={`mt-0.5 shrink-0 rounded-full px-2.5 py-0.5 text-xs font-bold ${
                            ligada ? "bg-[#0b3d2e] text-white" : "bg-white text-[#4d6b5e] ring-1 ring-[#d7e3dc]"
                          }`}
                        >
                          {ligada ? "I" : "O"}
                        </button>
                        <div className="min-w-0 flex-1">
                          <p className="text-sm"><Apa p={p} nomes={nomes} destaqueId={d.id} /></p>
                          <p className="text-xs text-[#4d6b5e]">
                            {p.tipo} · {p.classificacao} · aproveitada por {(p.selecionadaPor ?? []).length}/2 docentes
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
  );
}

function ImpactoPanel() {
  const { state, setState } = useAppData();
  const empty: CasoImpacto = { id: uid("imp"), titulo: "", descricao: "", evidencias: "", periodo: "" };
  const [form, setForm] = useState<CasoImpacto>(empty);

  function save() {
    if (!form.titulo.trim()) return;
    setState((s) => ({
      ...s,
      casosImpacto: s.casosImpacto.some((c) => c.id === form.id)
        ? s.casosImpacto.map((c) => (c.id === form.id ? form : c))
        : [...s.casosImpacto, form],
    }));
    setForm({ ...empty, id: uid("imp") });
  }

  return (
    <div className="grid gap-4 lg:grid-cols-[360px_1fr]">
      <Card>
        <h3 className="mb-3 font-semibold">Produto de impacto (10 melhores, item 3.3)</h3>
        <div className="space-y-3">
          <Field label="Título">
            <input className={inputCls} value={form.titulo} onChange={(e) => setForm({ ...form, titulo: e.target.value })} />
          </Field>
          <Field label="Descrição">
            <textarea className={inputCls} value={form.descricao} onChange={(e) => setForm({ ...form, descricao: e.target.value })} />
          </Field>
          <Field label="Evidências de impacto">
            <textarea className={inputCls} value={form.evidencias} onChange={(e) => setForm({ ...form, evidencias: e.target.value })} />
          </Field>
          <Field label="Período">
            <input className={inputCls} value={form.periodo} onChange={(e) => setForm({ ...form, periodo: e.target.value })} />
          </Field>
          <Button onClick={save}>Salvar</Button>
        </div>
      </Card>
      <Card>
        <div className="space-y-3">
          {state.casosImpacto.map((c) => (
            <div key={c.id} className="border-b border-[#e6eee9] pb-3">
              <div className="flex items-start justify-between gap-3">
                <p className="font-medium">{c.titulo}</p>
                <div className="flex gap-2">
                  <button className="text-sm text-[#0b3d2e] underline" onClick={() => setForm(c)}>Editar</button>
                  <button
                    className="text-sm text-red-700 underline"
                    onClick={() => setState((s) => ({ ...s, casosImpacto: s.casosImpacto.filter((x) => x.id !== c.id) }))}
                  >
                    Excluir
                  </button>
                </div>
              </div>
              <p className="text-sm text-[#4d6b5e]">{c.periodo} · {c.descricao}</p>
              <p className="text-sm">{c.evidencias}</p>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
