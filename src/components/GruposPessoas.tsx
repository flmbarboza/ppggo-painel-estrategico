"use client";

import { useAppData, useScores } from "@/context/AppDataContext";
import { Badge, Card } from "@/components/ui";
import { PONTOS_QUALIS } from "@/lib/constants";
import Link from "next/link";

const META = 80;

function Barra({ rotulo, valor, detalhe }: { rotulo: string; valor: number; detalhe: string }) {
  const cor = valor >= META ? "#2e9e5b" : valor >= 55 ? "#d99a16" : "#d64545";
  return (
    <div className="py-1.5">
      <div className="flex items-baseline justify-between gap-2 text-sm">
        <span className="font-medium text-[#12231c]">{rotulo}</span>
        <span className="text-xs text-[#4d6b5e]">
          {valor.toFixed(0)}% · meta {META}% · {detalhe}
        </span>
      </div>
      <div className="relative mt-1 h-2.5 rounded-full bg-[#e6eee9]">
        <div
          className="h-2.5 rounded-full"
          style={{ width: `${Math.min(100, Math.max(0, valor))}%`, background: cor }}
        />
        <div
          className="absolute -top-0.5 h-3.5 w-0.5 bg-[#12231c]"
          style={{ left: `${META}%` }}
          aria-hidden
        />
      </div>
    </div>
  );
}

export function GruposPessoas() {
  const { state } = useAppData();
  const { score, alertas } = useScores();

  const item = (codigo: string) =>
    score.quesitos.flatMap((q) => q.itens).find((i) => i.codigo === codigo)?.valor ?? 0;
  const media = (vals: number[]) =>
    vals.length ? vals.reduce((a, b) => a + b, 0) / vals.length : 0;

  const permanentes = state.docentes.filter((d) => d.categoria === "permanente");
  const discentes = state.discentes.filter((d) => d.tipo !== "egresso");
  const egressos = state.discentes.filter((d) => d.tipo === "egresso");

  const comissoes = [
    { rotulo: "CAAE — autoavaliação e egressos", valor: media([item("1.2"), item("1.3"), item("2.2")]) },
    { rotulo: "CAPP — pesquisa e produção", valor: media([item("2.1"), item("2.3"), item("2.4")]) },
    { rotulo: "CPECI — infra, planejamento e impacto", valor: media([item("1.1"), item("3.1"), item("3.2"), item("3.3")]) },
  ];

  const linhas = state.config.linhas.map((linha) => {
    const grupo = permanentes.filter((d) => d.linha.includes(linha));
    const comProducao = grupo.filter((d) =>
      state.producoes.some((p) => p.docenteIds.includes(d.id)),
    ).length;
    return {
      rotulo: `Linha de pesquisa ${linha}`,
      valor: grupo.length ? (comProducao / grupo.length) * 100 : 0,
      detalhe: `${grupo.length} DP · ${comProducao} com produção cadastrada`,
    };
  });

  const grupos = [
    ...comissoes.map((c) => ({ ...c, detalhe: "média dos itens da comissão" })),
    ...linhas,
    {
      rotulo: "Discentes",
      valor: discentes.length
        ? (discentes.filter((d) => d.producaoVinculada).length / discentes.length) * 100
        : 0,
      detalhe: discentes.length
        ? `${discentes.length} cadastrados · produção vinculada`
        : "base ainda não cadastrada",
    },
    {
      rotulo: "Egressos",
      valor: egressos.length
        ? (egressos.filter((d) => d.empregado).length / egressos.length) * 100
        : 0,
      detalhe: egressos.length
        ? `${egressos.length} cadastrados · atuação registrada`
        : "base ainda não cadastrada",
    },
  ];

  // Lacunas por docente permanente, para priorizar suporte (não ranking punitivo).
  const pessoas = permanentes
    .map((d) => {
      const prods = state.producoes.filter((p) => p.docenteIds.includes(d.id));
      const lacunas: string[] = [];
      if (!prods.some((p) => p.tipo === "ptt")) lacunas.push("sem PTT cadastrado");
      if (prods.filter((p) => p.tipo === "bibliografica").length < 2)
        lacunas.push("menos de 2 bibliográficas");
      if (!d.captaRecursosExternos && !d.bolsaProdutividade)
        lacunas.push("sem financiamento/bolsa registrado");
      if (!d.acoesImpacto) lacunas.push("impacto não registrado");
      if (d.linha === "A definir") lacunas.push("linha de pesquisa a definir");
      const completude = Math.max(0, 100 - lacunas.length * 20);
      const pontos4 = prods
        .map((p) => PONTOS_QUALIS[p.classificacao])
        .sort((a, b) => b - a)
        .slice(0, 4)
        .reduce((a, b) => a + b, 0);
      return { docente: d, lacunas, completude, pontos4 };
    })
    .sort((a, b) => a.completude - b.completude);

  const vermelhos = alertas.filter((a) => a.nivel === "vermelho").length;

  return (
    <div className="grid gap-4 lg:grid-cols-5">
      <Card className="lg:col-span-2">
        <h3 className="font-semibold text-[#0b3d2e]">Grupos × meta</h3>
        <p className="mb-2 text-xs text-[#4d6b5e]">
          Comissões, linhas de pesquisa, discentes e egressos. {vermelhos} alerta(s) vermelho(s)
          nas travas normativas.
        </p>
        {grupos.map((g) => (
          <Barra key={g.rotulo} rotulo={g.rotulo} valor={g.valor} detalhe={g.detalhe} />
        ))}
      </Card>
      <Card className="lg:col-span-3">
        <h3 className="font-semibold text-[#0b3d2e]">Pessoas — onde apoiar primeiro</h3>
        <p className="mb-3 text-xs text-[#4d6b5e]">
          Docentes permanentes ordenados pelas lacunas de cadastro/produção frente às metas da
          ficha. Lacuna pode ser falta de registro, não de desempenho.
        </p>
        <ul className="space-y-2">
          {pessoas.map(({ docente, lacunas, completude, pontos4 }) => (
            <li
              key={docente.id}
              className="flex flex-wrap items-center gap-x-3 gap-y-1 rounded-xl border border-[#e6eee9] bg-[#f8fbf9] px-3 py-2"
            >
              <Link
                href={`/detalhes#${docente.id}`}
                className="min-w-44 text-sm font-medium text-[#0b3d2e] underline decoration-[#c9a227] underline-offset-2"
              >
                {docente.nome}
              </Link>
              <Badge tone={completude >= META ? "green" : completude >= 55 ? "yellow" : "red"}>
                {lacunas.length === 0 ? "sem lacunas" : `${lacunas.length} lacuna(s)`}
              </Badge>
              <span className="text-xs text-[#4d6b5e]" title="Soma dos pontos oficiais (8/4/2/1/0) das 4 melhores produções cadastradas; máximo 32">
                4 melhores: {pontos4} pts
              </span>
              <span className="text-xs text-[#4d6b5e]">
                {lacunas.length ? lacunas.join(" · ") : "sem lacunas registradas"}
              </span>
              {docente.lattes ? (
                <a
                  className="ml-auto text-xs font-medium text-[#0b3d2e] underline"
                  href={docente.lattes}
                  target="_blank"
                  rel="noreferrer"
                >
                  Lattes
                </a>
              ) : null}
            </li>
          ))}
        </ul>
      </Card>
    </div>
  );
}
