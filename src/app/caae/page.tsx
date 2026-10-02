"use client";

import { JANELAS, uid } from "@/lib/constants";
import { useAppData } from "@/context/AppDataContext";
import { Badge, Button, Card, Field, inputCls } from "@/components/ui";
import type { Discente, JanelaEgresso } from "@/lib/types";

export default function CaaePage() {
  const { state, setState } = useAppData();
  const a = state.autoavaliacao;
  const egressos = state.discentes.filter((d) => d.tipo === "egresso");

  function patchAuto(partial: Partial<typeof a>) {
    setState((s) => ({ ...s, autoavaliacao: { ...s.autoavaliacao, ...partial } }));
  }

  function patchEgresso(id: string, partial: Partial<Discente>) {
    setState((s) => ({
      ...s,
      discentes: s.discentes.map((d) => (d.id === id ? { ...d, ...partial } : d)),
    }));
  }

  function addDestaque(janela: JanelaEgresso) {
    setState((s) => ({
      ...s,
      discentes: [
        ...s.discentes,
        {
          id: uid("eg"),
          nome: "Novo egresso de destaque",
          tipo: "egresso",
          linha: s.config.linhas[0],
          anoIngresso: 2020,
          anoDefesa: 2024,
          empregado: true,
          areaAtuacao: "",
          destaque: true,
          janelaDestaque: janela,
          relato: "",
          producaoVinculada: true,
          artigos: 0,
          eventos: 0,
          pontosProducao: 0,
        },
      ],
    }));
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-semibold text-[#0b3d2e]">CAAE — Autoavaliação e egressos</h2>
        <p className="mt-1 text-sm text-[#4d6b5e]">
          Itens 1.2 e 2.2 da ficha: política de autoavaliação, gestão participativa e relatos dos 5
          egressos de destaque por janela.
        </p>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <h3 className="mb-4 font-semibold text-[#0b3d2e]">Política de autoavaliação</h3>
          <div className="space-y-3">
            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={a.politicaAtiva}
                onChange={(e) => patchAuto({ politicaAtiva: e.target.checked })}
              />
              Política institucionalizada e em execução
            </label>
            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={a.relatorioDisponivel}
                onChange={(e) => patchAuto({ relatorioDisponivel: e.target.checked })}
              />
              Relatório da última rodada publicado
            </label>
            <Field label="Última rodada (AAAA-MM)">
              <input
                className={inputCls}
                value={a.ultimaRodada}
                onChange={(e) => patchAuto({ ultimaRodada: e.target.value })}
              />
            </Field>
            <Field label={`Participação da comunidade (${a.participacaoComunidade})`}>
              <input
                type="range"
                min={0}
                max={100}
                value={a.participacaoComunidade}
                onChange={(e) => patchAuto({ participacaoComunidade: Number(e.target.value) })}
                className="w-full"
              />
            </Field>
            <Field label={`Gestão participativa (${a.gestaoParticipativa})`}>
              <input
                type="range"
                min={0}
                max={100}
                value={a.gestaoParticipativa}
                onChange={(e) => patchAuto({ gestaoParticipativa: Number(e.target.value) })}
                className="w-full"
              />
            </Field>
          </div>
        </Card>
        <Card>
          <h3 className="mb-4 font-semibold text-[#0b3d2e]">Identidade e planejamento (apoio ao Q1)</h3>
          {[
            ["identidade", "Identidade do programa", a.identidade],
            ["infraestrutura", "Infraestrutura", a.infraestrutura],
            ["planejamento", "Planejamento estratégico", a.planejamento],
            ["alinhamentoPdi", "Alinhamento ao PDI", a.alinhamentoPdi],
            ["equidadeInclusao", "Equidade e inclusão", a.equidadeInclusao],
          ].map(([key, label, value]) => (
            <Field key={key} label={`${label} (${value})`}>
              <input
                type="range"
                min={0}
                max={100}
                value={Number(value)}
                onChange={(e) => patchAuto({ [key]: Number(e.target.value) })}
                className="mb-3 w-full"
              />
            </Field>
          ))}
        </Card>
      </div>

      {JANELAS.map((janela) => {
        const lista = egressos.filter((e) => e.destaque && e.janelaDestaque === janela);
        return (
          <Card key={janela}>
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="font-semibold text-[#0b3d2e]">Egressos de destaque · {janela}</h3>
                <p className="text-xs text-[#4d6b5e]">Meta da ficha: 5 relatos por janela temporal</p>
              </div>
              <div className="flex items-center gap-2">
                <Badge tone={lista.length >= 5 ? "green" : lista.length >= 3 ? "yellow" : "red"}>
                  {lista.length}/5
                </Badge>
                <Button onClick={() => addDestaque(janela)}>Adicionar relato</Button>
              </div>
            </div>
            <div className="grid gap-4 md:grid-cols-2">
              {lista.map((e) => (
                <div key={e.id} className="space-y-2 rounded-xl border border-[#e6eee9] p-3">
                  <input
                    className={inputCls}
                    value={e.nome}
                    onChange={(ev) => patchEgresso(e.id, { nome: ev.target.value })}
                  />
                  <input
                    className={inputCls}
                    placeholder="Área de atuação / cargo"
                    value={e.areaAtuacao}
                    onChange={(ev) => patchEgresso(e.id, { areaAtuacao: ev.target.value })}
                  />
                  <textarea
                    className={`${inputCls} min-h-28`}
                    placeholder="Relato de trajetória e impacto"
                    value={e.relato}
                    onChange={(ev) => patchEgresso(e.id, { relato: ev.target.value })}
                  />
                </div>
              ))}
            </div>
          </Card>
        );
      })}
    </div>
  );
}
