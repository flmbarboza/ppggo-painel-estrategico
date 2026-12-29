import type { Producao } from "@/lib/types";

// Referência em formato APA: Autores (ano). Título. Periódico, volume(número), páginas. DOI
// O autor referenciado (docente do dropdown) aparece em destaque.
export function Apa({
  p,
  nomes,
  destaqueId,
}: {
  p: Producao;
  nomes: Map<string, string>;
  destaqueId?: string;
}) {
  const autores =
    p.autores?.trim() ||
    p.docenteIds.map((id) => nomes.get(id) ?? id).join(", ");
  const sobrenome = destaqueId
    ? (nomes.get(destaqueId) ?? "").split(" ").slice(-1)[0]
    : "";
  const partes = sobrenome ? autores.split(new RegExp(`(${sobrenome})`, "i")) : [autores];
  const veiculo = p.veiculo?.trim();
  const vol = p.volume?.trim();
  const num = p.numero?.trim();
  const pag = p.paginas?.trim();
  return (
    <span>
      {partes.map((parte, i) =>
        sobrenome && parte.toLowerCase() === sobrenome.toLowerCase() ? (
          <strong key={i}>{parte}</strong>
        ) : (
          <span key={i}>{parte}</span>
        ),
      )}{" "}
      ({p.ano}). {p.titulo}.
      {veiculo ? (
        <>
          {" "}
          <em>{veiculo}</em>
          {vol ? (
            <>
              , <em>{vol}</em>
              {num ? `(${num})` : ""}
            </>
          ) : null}
          {pag ? `, ${pag}` : ""}.
        </>
      ) : null}
      {p.doi?.trim() ? (
        <>
          {" "}
          <a
            className="text-[#0b3d2e] underline"
            href={`https://doi.org/${p.doi.trim().replace(/^https?:\/\/doi\.org\//, "")}`}
            target="_blank"
            rel="noreferrer"
          >
            https://doi.org/{p.doi.trim().replace(/^https?:\/\/doi\.org\//, "")}
          </a>
        </>
      ) : null}
    </span>
  );
}
