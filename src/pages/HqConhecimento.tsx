import { Link } from "react-router-dom";
import { HQS } from "../features/hq/hqs";
import "./pages.css";
import "../features/hq/hq.css";

/** Estante de HQs: um card por história. */
export function HqConhecimento() {
  return (
    <div className="page">
      <div className="page__intro">
        <h2 className="page__title">HQ Conhecimento</h2>
        <p className="page__subtitle">Histórias em quadrinhos para fixar o conteúdo.</p>
      </div>
      <ul className="hq-grid">
        {HQS.map((hq) => (
          <li key={hq.slug}>
            <Link to={`/estudos/hq-conhecimento/${hq.slug}`} className="hq-card">
              <img className="hq-card__capa" src={hq.capa} alt="" width={720} height={404} />
              <span className="hq-card__corpo">
                <span className="hq-card__tema">{hq.tema} · {hq.paginas.length} páginas</span>
                <span className="hq-card__titulo">{hq.titulo}</span>
                <span className="hq-card__resumo">{hq.resumo}</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
