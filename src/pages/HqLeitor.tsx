import { useEffect, useState } from "react";
import { Link, Navigate, useParams } from "react-router-dom";
import { ArrowLeft, ZoomIn, ZoomOut } from "lucide-react";
import { Button } from "../components/ui/Button";
import { HQS } from "../features/hq/hqs";
import "./pages.css";
import "../features/hq/hq.css";

/** Leitor: páginas em sequência, com ampliação e o texto de cada página. */
export function HqLeitor() {
  const { slug } = useParams();
  const [ampliado, setAmpliado] = useState(false);
  const hq = HQS.find((h) => h.slug === slug);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [slug]);

  if (!hq) return <Navigate to="/estudos/hq-conhecimento" replace />;

  return (
    <div className="page hq">
      <div className="hq__topo">
        <div className="page__intro">
          <Link to="/estudos/hq-conhecimento" className="hq__voltar">
            <ArrowLeft size={16} aria-hidden="true" /> HQ Conhecimento
          </Link>
          <h2 className="page__title">{hq.titulo}</h2>
          <p className="page__subtitle">Sessão {hq.sessao} · {hq.tema}</p>
        </div>
        <Button
          type="button"
          variant="secondary"
          className="hq__zoom"
          aria-pressed={ampliado}
          icon={ampliado ? <ZoomOut size={18} /> : <ZoomIn size={18} />}
          onClick={() => setAmpliado((a) => !a)}
        >
          {ampliado ? "Ajustar à tela" : "Ampliar"}
        </Button>
      </div>

      {hq.paginas.map((p, i) => (
        <article key={p.src} className="hq__pagina">
          <div
            className={`hq__quadro ${ampliado ? "is-ampliado" : ""}`}
            tabIndex={ampliado ? 0 : undefined}
            role={ampliado ? "region" : undefined}
            aria-label={ampliado ? `Página ${i + 1} ampliada` : undefined}
          >
            <img
              src={p.src}
              alt={`Página ${i + 1} de ${hq.paginas.length}: ${p.titulo}. O texto completo está logo abaixo.`}
              width={hq.largura}
              height={hq.altura}
              loading={i === 0 ? "eager" : "lazy"}
            />
          </div>
          <details className="hq__texto">
            <summary>Ler o texto da página {i + 1}</summary>
            {p.texto.map((t) => <p key={t}>{t}</p>)}
            {p.codigos?.map((c) => (
              <figure key={c.titulo} className="hq__codigo">
                <figcaption>{c.titulo}</figcaption>
                <pre tabIndex={0} aria-label={`Código: ${c.titulo}`}><code>{c.fonte}</code></pre>
              </figure>
            ))}
          </details>
        </article>
      ))}
    </div>
  );
}
